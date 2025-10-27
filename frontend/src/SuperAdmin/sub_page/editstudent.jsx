import React, { useState } from 'react';

function Editstudent({ student, onClose, onSave }) {
  const [formData, setFormData] = useState(student);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  if (!student) {
    return (
      <div className="text-center">
        <h2 className="text-xl font-semibold mb-2">Student not found</h2>
        <button onClick={onClose} className="text-blue-500 hover:text-blue-700">
          Return to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold">Edit Student</h2>
        <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
          &times;
        </button>
      </div>
      <form onSubmit={handleSubmit} className="space-y-4">
        <label className="block">
          Name
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            className="border p-2 w-full"
          />
        </label>
        <label className="block">
          Section
          <input
            type="text"
            name="section"
            value={formData.section}
            onChange={handleChange}
            className="border p-2 w-full"
          />
        </label>
        <label className="block">
          Course
          <input
            type="text"
            name="course"
            value={formData.course}
            onChange={handleChange}
            className="border p-2 w-full"
          />
        </label>
        <label className="block">
          Address
          <input
            type="text"
            name="address"
            value={formData.address}
            onChange={handleChange}
            className="border p-2 w-full"
          />
        </label>
        <label className="block">
          Student ID
          <input
            type="text"
            name="studentId"
            value={formData.studentId}
            onChange={handleChange}
            className="border p-2 w-full"
          />
        </label>
        <button type="submit" className="bg-blue-500 text-white px-4 py-2 rounded">
          Save Changes
        </button>
      </form>
    </div>
  );
}

export default Editstudent;
