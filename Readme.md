# Flow
## 1. Example Document
Imagine the user uploads a PDF called:
company_handbook.pdf
Content:
Acme Corp Employee Handbook

### Vacation Policy
Employees receive 20 days of paid vacation per year. Vacation days must be approved by the employee's manager at least two weeks in advance.

### Remote Work Policy
Employees may work remotely up to three days per week. All remote work must be coordinated with the team lead.

### Expense Reimbursement
Employees can be reimbursed for business expenses including travel, meals, and office supplies. Receipts must be submitted within 30 days.

### Security Policy
Employees must use multi-factor authentication when accessing company systems. Passwords must be rotated every 90 days.

## 2. User Question
The user asks in the chat UI:
How many vacation days do employees receive?

## 3. Document Ingestion Pipeline
When the user uploads the document, the system runs the ingestion pipeline.
Upload → Text Extraction → Chunking → Embeddings → Vector DB

## 4. Step 1 — Extract Text
The backend extracts text from the PDF.
Result:
Acme Corp Employee Handbook

Vacation Policy
Employees receive 20 days of paid vacation per year. Vacation days must be approved by the employee's manager at least two weeks in advance.

Remote Work Policy
Employees may work remotely up to three days per week. All remote work must be coordinated with the team lead.

Expense Reimbursement
Employees can be reimbursed for business expenses including travel, meals, and office supplies. Receipts must be submitted within 30 days.

Security Policy
Employees must use multi-factor authentication when accessing company systems. Passwords must be rotated every 90 days.

## 5. Step 2 — Chunking the Document
LLMs work best when documents are split into small chunks.
Example config:
chunk_size = 200 characters
chunk_overlap = 50 characters

Resulting Chunks
Chunking produces something like this:

### Chunk 1
Acme Corp Employee Handbook
Vacation Policy
Employees receive 20 days of paid vacation per year. Vacation days must be approved by the employee's manager at least two weeks in advance.

### Chunk 2
Remote Work Policy
Employees may work remotely up to three days per week. All remote work must be coordinated with the team lead.

### Chunk 3
Expense Reimbursement
Employees can be reimbursed for business expenses including travel, meals, and office supplies. Receipts must be submitted within 30 days.

### Chunk 4
Security Policy
Employees must use multi-factor authentication when accessing company systems. Passwords must be rotated every 90 days.

## 6. Step 3 — Generate Embeddings
Each chunk is converted into a vector embedding.
Embedding = numeric representation of meaning.

Example model:
BAAI/bge-small-en-v1.5

Each chunk becomes something like:
Chunk 1 → [0.12, -0.77, 0.43, ... 384 values]
Chunk 2 → [0.66, 0.01, -0.22, ...]
Chunk 3 → [-0.51, 0.87, -0.10, ...]
Chunk 4 → [0.33, -0.18, 0.91, ...]

These vectors capture semantic meaning.
Example idea:
"vacation days"
will be close in vector space to
"paid leave"
"time off"
"holiday policy"

## 7. Step 4 — Store in Vector Database
Now each chunk + embedding is stored in Qdrant.
The database record looks like this:
collection: documents
Each item:
{
  id: 1,
  vector: [0.12, -0.77, 0.43, ...],
  payload: {
    text: "Employees receive 20 days of paid vacation per year...",
    source: "company_handbook.pdf",
    chunk_id: 1
  }
}
Visual Representation
Vector DB (Qdrant)

ID | VECTOR (embedding) | TEXT
--------------------------------------------
1  | [0.12, -0.77...]   | Vacation Policy...
2  | [0.66, 0.01...]    | Remote Work Policy...
3  | [-0.51, 0.87...]   | Expense Reimbursement...
4  | [0.33, -0.18...]   | Security Policy...

## 8. User Asks Question
User query:
How many vacation days do employees receive?

## 9. Query Embedding
The system converts the question into a vector.
query_vector = embed("How many vacation days do employees receive?")
Example:
[0.11, -0.74, 0.44, ...]

## 10. Vector Search
Now the vector DB finds closest vectors using cosine similarity.
query_vector
     ↓
Vector search
Similarity results:
Chunk 1 → 0.92  (Vacation policy)
Chunk 2 → 0.31
Chunk 3 → 0.28
Chunk 4 → 0.10
Top result:
Chunk 1

## 11. Retrieved Context
The system retrieves the chunk text:
Vacation Policy
Employees receive 20 days of paid vacation per year.
Vacation days must be approved by the employee's manager at least two weeks in advance.

## 12. Build the Prompt
Now the LLM prompt becomes:
Answer the question using the context.

Context:
Vacation Policy
Employees receive 20 days of paid vacation per year.
Vacation days must be approved by the employee's manager at least two weeks in advance.

Question:
How many vacation days do employees receive?

## 13. LLM Generates Answer
The LLM produces:
Employees receive 20 days of paid vacation per year.

## 14. Response Returned to Frontend
Frontend chat UI shows:
User:
How many vacation days do employees receive?

Assistant:
Employees receive 20 days of paid vacation per year.

## 15. Why Chunking Matters
Without chunking, the system would embed the entire document as one vector.
Problem:
Vacation
Remote work
Security
Expenses
All mixed → worse search.
Chunking creates topic-focused vectors.

## 16. Example of Chunk Overlap
Overlap helps preserve context.
Example:
Original text:
Employees receive 20 days of paid vacation per year.
Vacation days must be approved by the manager.

Chunks:
Chunk 1
Employees receive 20 days of paid vacation per year.

Chunk 2
paid vacation per year. Vacation days must be approved by the manager.
Overlap = "paid vacation per year"
This helps retrieval.

## 17. Real Storage Example (Qdrant)
Actual stored item:
{
 id: "chunk-1",

 vector: [0.12, -0.77, 0.43, ...],

 payload: {
   text: "Employees receive 20 days of paid vacation per year.",
   document: "company_handbook.pdf",
   chunk: 1
 }
}

## 18. Full Data Flow Summary
User uploads PDF
        │
        ▼
Text extraction
        │
        ▼
Chunking
        │
        ▼
Embeddings
        │
        ▼
Store in vector DB
        │
        ▼
User asks question
        │
        ▼
Embed question
        │
        ▼
Vector search
        │
        ▼
Retrieve chunks
        │
        ▼
LLM prompt
        │
        ▼
Answer

## 19. What Makes a Good RAG System
Key things that matter:
Chunk size
Typical:
300–800 tokens
Top-K retrieval
k = 3–5
Good embeddings
Examples:
bge-small
bge-large
text-embedding-3-large
