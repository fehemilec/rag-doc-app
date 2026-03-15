import axios from "axios";

const API = "http://localhost:8000";

export const uploadFile = (file) => {

  const form = new FormData();
  form.append("file", file);

  return axios.post(`${API}/upload`, form);
};

export const askQuestion = (question) => {

  return axios.post(`${API}/chat`, {
    question: question
  });

};