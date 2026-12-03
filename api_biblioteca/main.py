
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import sqlite3

app = FastAPI(title="API Biblioteca")

# Permitir comunicação com o aplicativo
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Conexão com o banco de dados
def conectar():
    return sqlite3.connect("biblioteca.db")

# Criar tabela
with conectar() as conexao:
    conexao.execute("""
        CREATE TABLE IF NOT EXISTS livros (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            titulo TEXT NOT NULL,
            autor TEXT NOT NULL,
            ano INTEGER NOT NULL,
            categoria TEXT NOT NULL
        )
    """)

# Modelo dos livros
class Livro(BaseModel):
    titulo: str
    autor: str
    ano: int
    categoria: str

# Rota inicial
@app.get("/")
def inicio():
    return {"mensagem": "API Biblioteca funcionando!"}

# GET - Listar livros
@app.get("/livros")
def listar_livros():
    with conectar() as conexao:
        conexao.row_factory = sqlite3.Row
        livros = conexao.execute(
            "SELECT * FROM livros"
        ).fetchall()

    return {"livros": [dict(livro) for livro in livros]}

# GET - Consultar livro específico
@app.get("/livros/{id}")
def buscar_livro(id: int):
    with conectar() as conexao:
        conexao.row_factory = sqlite3.Row
        livro = conexao.execute(
            "SELECT * FROM livros WHERE id = ?", (id,)
        ).fetchone()

    if livro is None:
        raise HTTPException(status_code=404, detail="Livro não encontrado")

    return dict(livro)

# POST - Cadastrar livro
@app.post("/livros")
def cadastrar_livro(livro: Livro):
    with conectar() as conexao:
        cursor = conexao.execute(
            """INSERT INTO livros (titulo, autor, ano, categoria)
               VALUES (?, ?, ?, ?)""",
            (livro.titulo, livro.autor, livro.ano, livro.categoria)
        )
        novo_id = cursor.lastrowid

    return {"mensagem": "Livro cadastrado!", "id": novo_id}

# PUT - Atualizar livro
@app.put("/livros/{id}")
def atualizar_livro(id: int, livro: Livro):
    with conectar() as conexao:
        cursor = conexao.execute(
            """UPDATE livros
               SET titulo = ?, autor = ?, ano = ?, categoria = ?
               WHERE id = ?""",
            (livro.titulo, livro.autor, livro.ano, livro.categoria, id)
        )

        if cursor.rowcount == 0:
            raise HTTPException(status_code=404, detail="Livro não encontrado")

    return {"mensagem": "Livro atualizado!"}

# DELETE - Excluir livro
@app.delete("/livros/{id}")
def excluir_livro(id: int):
    with conectar() as conexao:
        cursor = conexao.execute(
            "DELETE FROM livros WHERE id = ?", (id,)
        )

        if cursor.rowcount == 0:
            raise HTTPException(status_code=404, detail="Livro não encontrado")

    return {"mensagem": "Livro excluído!"}
