import axios from 'axios'

const api = axios.create({
  //Le backend tourne sur le port 5000
  baseURL: 'http://localhost:5000/api',
})

export default api