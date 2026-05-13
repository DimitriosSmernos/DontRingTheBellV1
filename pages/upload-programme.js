// pages/upload-programme.js
import { useState, useEffect } from 'react';
import * as XLSX from 'xlsx';
import Navbar from '@/components/Navbar';

export default function UploadProgrammePage() {
  const [parsedData, setParsedData] = useState([]);
  const [users, setUsers] = useState([]);
  const [selectedUserEmails, setSelectedUserEmails] = useState([]);

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      const bstr = evt.target.result;
      const wb = XLSX.read(bstr, { type: 'binary' });
      const sheetName = wb.SheetNames[0];
      const ws = wb.Sheets[sheetName];
      const data = XLSX.utils.sheet_to_json(ws, { defval: null });

      const isValid = data.every((row) =>
        'date' in row && 'exercise' in row && 'set_number' in row && 'reps' in row && 'load' in row
      );

      if (!isValid) {
        alert('❗ Invalid Excel format. Columns required: date, exercise, set_number, reps, load');
        return;
      }

      setParsedData(data);
    };
    reader.readAsBinaryString(file);
  };

  useEffect(() => {
    fetch('/api/get-all-users')
      .then((res) => res.json())
      .then((data) => {
        setUsers(data.users);
      });
  }, []);

  const toggleUserSelection = (email) => {
    setSelectedUserEmails((prev) =>
      prev.includes(email) ? prev.filter((e) => e !== email) : [...prev, email]
    );
  };

  const handleSaveToUsers = async () => {
    if (parsedData.length === 0) {
      alert('❗ No programme data to assign.');
      return;
    }
    if (selectedUserEmails.length === 0) {
      alert('❗ Please select at least one user.');
      return;
    }

    const res = await fetch('/api/assign-programme-to-users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        users: selectedUserEmails,
        programme: parsedData,
      }),
    });

    const data = await res.json();
    if (res.ok) {
      alert('✅ Programme assigned successfully!');
    } else {
      alert(`❌ Error: ${data.error}`);
    }
  };

  return (
    <>
      <Navbar />
      <div className="container">
        <h2>Upload Weekly Programme</h2>
        <input type="file" accept=".xlsx, .xls" onChange={handleFileUpload} />

        {parsedData.length > 0 && (
          <>
            <h3>Preview of Uploaded Programme</h3>
            <div className="table-scroll">
<table className="program">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Exercise</th>
                  <th>Set</th>
                  <th>Reps</th>
                  <th>Load</th>
                </tr>
              </thead>
              <tbody>
                {parsedData.map((row, idx) => (
                  <tr key={idx}>
                    <td>{row.date}</td>
                    <td>{row.exercise}</td>
                    <td>{row.set_number}</td>
                    <td>{row.reps}</td>
                    <td>{row.load}</td>
                  </tr>
                ))}
              </tbody>
            </table>
</div>

            <h3>Select Users to Assign This Programme</h3>
            <div className="table-scroll">
<table className="program">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Role</th>
                  <th>Select</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user, idx) => (
                  <tr key={user.email}>
                    <td>{idx + 1}</td>
                    <td>{user.name}</td>
                    <td>{user.email}</td>
                    <td>{user.phone}</td>
                    <td>{user.role}</td>
                    <td>
                      <input
                        type="checkbox"
                        checked={selectedUserEmails.includes(user.email)}
                        onChange={() => toggleUserSelection(user.email)}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
</div>

            <button className="custom-today"
            onClick={handleSaveToUsers}>💾 Save Programme to Selected Users</button>
          </>
        )}
      </div>
    </>
  );
}
