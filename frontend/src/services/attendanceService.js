import api from './api';

const getAllAttendance = () => {
  return api.get('/attendance');
};

const addOrUpdateAttendance = (data) => {
  return api.post('/attendance', data);
};

const deleteAttendance = (id) => {
  return api.delete(`/attendance/${id}`);
};

const attendanceService = {
  getAllAttendance,
  addOrUpdateAttendance,
  deleteAttendance,
};

export default attendanceService;
