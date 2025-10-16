# DocuTok

## A local RAG application to chat with your pdf/txt files!

### Benefits

* Completely local and private. Your documents do not leave your computer.
* Llama index and Llama embedding - fast and AI enriched vector search

### Instructions

1. Install ollama (https://ollama.com/download)
2. Pull llama3.2: `ollama pull llama3.2`
3. Verify llama3.2 is running by chatting with it: `ollama run llama3.2`
4. Clone this repository and run `npm install` inside the project directory.
5. Run `npm start`
6. Visit http://localhost:3000 to upload a PDF/TXT file and ask llama questions about it.

___

Note: The indexing/embedding of the document and searching the vector DB may take a long time depending upon your CPU/GPU and RAM/VRAM availability and the size of the document you've uploaded. Be patient.