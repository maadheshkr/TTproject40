import api from './api';

const getAllSessions = () => {
  return api.get('/study-sessions');
};

const logSession = (data) => {
  return api.post('/study-sessions', data);
};

const studyService = {
  getAllSessions,
  logSession,
};

export default studyService;
