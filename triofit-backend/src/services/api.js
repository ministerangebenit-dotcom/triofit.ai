import axios from "axios";

const API_URL = 'https://triofitai-production-1114.up.railway.app/api';
Files to Check and Modify

export async function sendChat(messages) {

  const res = await axios.post(`${API_URL}/chat`, {
    messages
  });

  return res.data.reply;
}
