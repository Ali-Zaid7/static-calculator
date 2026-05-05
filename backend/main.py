from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import calculate, export

app = FastAPI(title="Statics Calculator API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(calculate.router)
app.include_router(export.router)


@app.get("/health")
def health():
    return {"status": "ok"}
