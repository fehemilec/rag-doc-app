from fastapi import FastAPI, UploadFile
from fastapi.middleware.cors import CORSMiddleware

from qdrant_client import QdrantClient
from qdrant_client.http.models import VectorParams, Distance, PointStruct

from sentence_transformers import SentenceTransformer
from pypdf import PdfReader

import uuid
import requests

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Embedding model
model = SentenceTransformer("BAAI/bge-small-en-v1.5")

# Vector DB
qdrant = QdrantClient(host="qdrant", port=6333)

collection = "documents"

qdrant.recreate_collection(
    collection_name=collection,
    vectors_config=VectorParams(size=384, distance=Distance.COSINE)
)

def chunk_text(text, size=500):
    chunks = []
    for i in range(0, len(text), size):
        chunks.append(text[i:i+size])
    return chunks


def extract_text(file):
    reader = PdfReader(file)
    text = ""
    for page in reader.pages:
        text += page.extract_text()
    return text


@app.post("/upload")
async def upload(file: UploadFile):

    text = extract_text(file.file)

    chunks = chunk_text(text)

    points = []

    for chunk in chunks:

        embedding = model.encode(chunk).tolist()

        points.append(
            PointStruct(
                id=str(uuid.uuid4()),
                vector=embedding,
                payload={"text": chunk}
            )
        )

    qdrant.upsert(collection_name=collection, points=points)

    return {"chunks": len(chunks)}


@app.post("/chat")
async def chat(body: dict):

    question = body["question"]

    query_vector = model.encode(question).tolist()

    hits = qdrant.query_points(
        collection_name=collection,
        query=query_vector,
        limit=3
    )

    context = "\n".join(
        [p.payload["text"] for p in hits.points]
    )

    
    prompt = f"""
Answer the question using the context.

Context:
{context}

Question:
{question}
"""

    print("Prompt:", prompt)

    response = requests.post(
        "http://ollama:11434/api/generate",
        json={
            "model": "llama3",
            "prompt": prompt,
            "stream": False
        }
    )

    print("OLLAMA STATUS:", response.status_code)
    print("OLLAMA RESPONSE:", response.text)

    answer = response.json()["response"]

    return {"answer": answer}