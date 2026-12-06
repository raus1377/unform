"""Local demonstration backend. Do not expose without authentication and consent controls."""
import json, os, sqlite3
from pathlib import Path
from typing import Literal
from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field
ROOT=Path(__file__).resolve().parent
DB=os.getenv('UNFORM_DB',str(ROOT/'feedback.sqlite3'))
app=FastAPI(title='Unform local demo')
def connect():
    c=sqlite3.connect(DB);c.execute('CREATE TABLE IF NOT EXISTS feedback(id TEXT PRIMARY KEY, payload TEXT NOT NULL)');return c
class Feedback(BaseModel):
    id:str=Field(max_length=100)
    page:str=Field(max_length=2048)
    selector:str=Field(max_length=4096)
    element:str=Field(max_length=300)
    mode:Literal['point','rage','peak']
    message:str=Field(max_length=10000)
    screenshot:str=Field(default='',max_length=3000000)
    voice:str=Field(default='',max_length=3000000)
    created_at:str=Field(max_length=80)
    status:Literal['open','fixed']='open'
class Status(BaseModel):
    status:Literal['open','fixed']
@app.get('/api/feedback')
def items():
    with connect() as c: return {'items':[json.loads(r[0]) for r in c.execute('SELECT payload FROM feedback ORDER BY rowid DESC')]}
@app.post('/api/feedback',status_code=201)
def create(item:Feedback):
    if item.screenshot and not item.screenshot.startswith('data:image/png;base64,'): raise HTTPException(400,'Invalid screenshot')
    if item.voice and not item.voice.startswith('data:audio/'): raise HTTPException(400,'Invalid audio')
    try:
        with connect() as c: c.execute('INSERT INTO feedback VALUES (?,?)',(item.id,item.model_dump_json()))
    except sqlite3.IntegrityError: raise HTTPException(409,'Duplicate feedback ID')
    return {'id':item.id}
@app.patch('/api/feedback/{item_id}')
def status(item_id:str,change:Status):
    with connect() as c:
        r=c.execute('SELECT payload FROM feedback WHERE id=?',(item_id,)).fetchone()
        if not r: raise HTTPException(404,'Feedback not found')
        item=json.loads(r[0]);item['status']=change.status;c.execute('UPDATE feedback SET payload=? WHERE id=?',(json.dumps(item),item_id))
    return {'status':change.status}
# Serve only public frontend files, never the database or source configuration.
from fastapi.responses import FileResponse
@app.get('/')
@app.get('/index.html')
def index(): return FileResponse(ROOT/'index.html')
@app.get('/{asset}')
def asset(asset:str):
    if asset not in {'widget.js','demo.js','style.css'}: raise HTTPException(404)
    return FileResponse(ROOT/asset)
