import { useState, useEffect } from 'react';

function EmployeesPage() {
  const [employees, setEmployees] = useState([]);
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [email, setEmail] = useState('');

  function loadEmployees() {
    fetch('http://127.0.0.1:8000/employees/')
      .then((response) => response.json())
      .then((data) => setEmployees(data));
  }

  useEffect(() => {
    loadEmployees();
  }, []);

  function handleSubmit(event) {
    event.preventDefault();

    const employeeData = { name: name, role: role, email: email };

    fetch('http://127.0.0.1:8000/employees/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(employeeData),
    }).then(() => {
      resetForm();
      loadEmployees();
    });
  }

  function resetForm() {
    setName('');
    setRole('');
    setEmail('');
  }

  function handleDelete(id) {
    fetch(`http://127.0.0.1:8000/employees/${id}`, {
      method: 'DELETE',
    }).then(() => {
      loadEmployees();
    });
  }

  return (
    <div>
      <h1>Employees</h1>

      <div className="stats">
        <div className="stat-card">
          <p className="stat-label">Total Employees</p>
          <p className="stat-number">{employees.length}</p>
        </div>
      </div>

      <form className="add-form" onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <input
          type="text"
          placeholder="Role"
          value={role}
          onChange={(e) => setRole(e.target.value)}
          required
        />
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <button type="submit">Add Employee</button>
      </form>

      <table className="product-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Role</th>
            <th>Email</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {employees.map((employee) => (
            <tr key={employee.id}>
              <td>{employee.id}</td>
              <td>{employee.name}</td>
              <td>{employee.role}</td>
              <td>{employee.email}</td>
              <td>
                <button onClick={() => handleDelete(employee.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default EmployeesPage;
