const chatHistory = document.querySelector('.chat-history')
const chatInput = document.getElementById('chat-input')
const sendBtn = document.getElementById('send-btn')
const uploadBtn = document.getElementById('upload-btn')
const fileInput = document.getElementById('file-input')
const uploadStatus = document.getElementById('upload-status')
const uploadContainer = document.getElementById('upload-container')
const chatContainer = document.getElementById('chat-container')
const fileName = document.getElementById('file-name')
const backButton = document.querySelector('button.back-arrow')

backButton.addEventListener('click', () => {
    document.location.reload()
})

let sessionId = null

function addMessage(content, isUser) {
    const messageDiv = document.createElement('div')
    messageDiv.className = `message ${isUser ? 'user-message' : 'assistant-message'}`
    messageDiv.textContent = content
    chatHistory.appendChild(messageDiv)
    chatHistory.scrollTop = chatHistory.scrollHeight
    return messageDiv
}

// File upload handlers
uploadBtn.addEventListener('click', () => {
    fileInput.click()
})

fileInput.addEventListener('change', async (e) => {
    const file = e.target.files[0]
    if (!file) return

    if (!file.name.endsWith('.txt') && !file.name.endsWith('.pdf')) {
        uploadStatus.textContent = 'Please select a .txt or .pdf file'
        uploadStatus.className = 'upload-status error'
        return
    }

    uploadStatus.textContent = 'Uploading and processing...'
    uploadStatus.className = 'upload-status processing'
    uploadBtn.disabled = true

    try {
        const formData = new FormData()
        formData.append('file', file)

        const response = await fetch('/api/upload', {
            method: 'POST',
            body: formData
        })

        const data = await response.json()

        if (!response.ok) {
            throw new Error(data.error || 'Upload failed')
        }
        sessionId = data.sessionId
        fileName.textContent = `Document: ${data.fileName}`
        uploadStatus.textContent = 'Upload successful! Starting chat...'
        uploadStatus.className = 'upload-status success'

        // Wait a moment then switch to chat view
        setTimeout(() => {
            uploadContainer.style.display = 'none'
            chatContainer.style.display = 'flex'
            chatInput.focus()
        }, 1000)
    } catch (error) {
        uploadStatus.textContent = `Error: ${error.message}`
        uploadStatus.className = 'upload-status error'
        uploadBtn.disabled = false
    }
})

async function sendMessage() {
    const message = chatInput.value.trim()
    if (!message || !sessionId) return

    // Add user message to chat
    addMessage(message, true)

    // Clear input and disable controls
    chatInput.value = ''
    chatInput.disabled = true
    sendBtn.disabled = true

    // Create assistant message div for streaming
    const assistantMessage = addMessage('Reading document, please wait...', false)
    let fullResponse = ''

    try {
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message, sessionId })
        })

        const reader = response.body.getReader()
        const decoder = new TextDecoder()

        while (true) {
            const { done, value } = await reader.read()
            if (done) break

            const chunk = decoder.decode(value)
            const lines = chunk.split('\n')

            for (const line of lines) {
                if (line.startsWith('data: ')) {
                    const data = line.slice(6)
                    if (data === '[DONE]') break

                    try {
                        const parsed = JSON.parse(data)
                        if (parsed.content) {
                            fullResponse += parsed.content
                            assistantMessage.textContent = fullResponse
                            chatHistory.scrollTop = chatHistory.scrollHeight
                        }
                        if (parsed.error) {
                            assistantMessage.textContent = `Error: ${parsed.error}`
                        }
                    } catch (e) {
                        console.error('Parse error:', e)
                    }
                }
            }
        }
    } catch (error) {
        console.error('Error:', error)
        assistantMessage.textContent = `Error: ${error.message}`
    }

    // Re-enable controls
    chatInput.disabled = false
    sendBtn.disabled = false
    chatInput.focus()
}

// Event listeners
sendBtn.addEventListener('click', sendMessage)

chatInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.ctrlKey) {
        e.preventDefault()
        sendMessage()
    }
})

// Auto-resize textarea
chatInput.addEventListener('input', () => {
    chatInput.style.height = 'auto'
    chatInput.style.height = chatInput.scrollHeight + 'px'
})

console.log('Docutok app loaded')