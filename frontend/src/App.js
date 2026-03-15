import React, {useState} from "react";
import {uploadFile, askQuestion} from "./api";

export default function App() {

  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [file, setFile] = useState(null);

  const upload = async () => {

    if(!file) return;

    await uploadFile(file);

    alert("Uploaded");
  };

  const ask = async () => {

    const res = await askQuestion(question);

    setAnswer(res.data.answer);
  };

  return (

    <div style={{padding:40,fontFamily:"Arial"}}>

      <h2>RAG Document Chat</h2>

      <h3>Upload Document</h3>

      <input
        type="file"
        onChange={(e)=>setFile(e.target.files[0])}
      />

      <button onClick={upload}>Upload</button>

      <hr/>

      <h3>Ask Question</h3>

      <input
        style={{width:400}}
        value={question}
        onChange={(e)=>setQuestion(e.target.value)}
      />

      <button onClick={ask}>Ask</button>

      <h3>Answer</h3>

      <div>{answer}</div>

    </div>
  );
}