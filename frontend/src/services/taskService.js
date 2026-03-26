import api from './api';

const getAllTasks = () => {
  return api.get('/tasks');
};

const createTask = (data) => {
  return api.post('/tasks', data);
};

const updateTask = (id, data) => {
  return api.put(`/tasks/${id}`, data);
};

const deleteTask = (id) => {
  return api.delete(`/tasks/${id}`);
};

const taskService = {
  getAllTasks,
  createTask,
  updateTask,
  deleteTask,
};

export default taskService;
