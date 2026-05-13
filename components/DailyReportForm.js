// import { useEffect, useState } from 'react';

// export default function DailyReportForm({ day, date, userEmail }) {
//   const [text, setText] = useState('');
//   const [loaded, setLoaded] = useState(false);
//   const [status, setStatus] = useState('');
//   const [lastSavedText, setLastSavedText] = useState('');
//   const [adminResponse, setAdminResponse] = useState(null); // ✅ New state

//   useEffect(() => {
//     const fetchData = async () => {
//       try {
//         // Fetch user's report
//         const reportRes = await fetch(`/api/get-report?email=${encodeURIComponent(userEmail)}&date=${date}`);
//         const reportData = await reportRes.json();

//         if (reportRes.ok) {
//           setText(reportData.text || '');
//           setLastSavedText(reportData.text || '');
//         }

//         // Fetch admin's response
//         const responseRes = await fetch(`/api/get-response?email=${encodeURIComponent(userEmail)}&date=${date}`);
//         const responseData = await responseRes.json();

//         if (responseRes.ok) {
//           setAdminResponse(responseData);
//         }
//       } catch (err) {
//         console.error('Fetch error', err);
//       } finally {
//         setLoaded(true);
//       }
//     };

//     fetchData();
//   }, [userEmail, date]);

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     const submitted_at = new Date().toISOString().split('T')[0];

//     const res = await fetch('/api/submit-report', {
//       method: 'POST',
//       headers: { 'Content-Type': 'application/json' },
//       body: JSON.stringify({ userEmail, date, text, submitted_at }),
//     });

//     if (res.ok) {
//       setStatus('✅ Report saved.');
//       setLastSavedText(text);
//       setText('');
//       alert("✅ Report saved.");
//     } else {
//       setStatus('❌ Failed to save report.');
//       alert("Failed to save report.");
//     }
//   };

//   if (!loaded) return <p>Loading report for {day}...</p>;

//   return (
//     <div style={{ marginBottom: '30px' }}>
//       <h1>Your report on the today's programme:</h1>
//       <h4>{day} ({date})</h4>

//       <form onSubmit={handleSubmit} className="daily-report-form">
//         <textarea
//           value={text}
//           onChange={(e) => setText(e.target.value)}
//           rows={3}
//           className="daily-report-textarea"
//           placeholder={`Write your feedback for ${day}...`}
//         />
//         <button type="submit" className="daily-report-btn">💾 Save Report</button>
//       </form>

//       {loaded && lastSavedText && (
//         <div className="submitted-report">
//           <h2>You have submitted:</h2>
//           <h2>{lastSavedText}</h2>
//         </div>
//       )}

//       {adminResponse && (
//         <div
//           className="submitted-report"
//           style={{
//             backgroundColor: '#f3f3f3',
//             padding: '10px',
//             borderLeft: '4px solid green',
//             marginTop: '10px',
//           }}
//         >
//           <h3>🟢 Admin responded:</h3>
//           <p>{adminResponse.response}</p>
//           <small><em>{adminResponse.responded_at}</em></small>
//         </div>
//       )}
//     </div>
//   );
// }
import { useEffect, useState } from 'react';

export default function DailyReportForm({ day, date, userEmail }) {
  const [text, setText] = useState('');
  const [loaded, setLoaded] = useState(false);
  const [status, setStatus] = useState('');
  const [lastSavedText, setLastSavedText] = useState('');
  const [adminResponse, setAdminResponse] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const reportRes = await fetch(`/api/get-report?email=${encodeURIComponent(userEmail)}&date=${date}`);
        const reportData = await reportRes.json();

        if (reportRes.ok) {
          setText(reportData.text || '');
          setLastSavedText(reportData.text || '');
        }

        const responseRes = await fetch(`/api/get-response?email=${encodeURIComponent(userEmail)}&date=${date}`);
        const responseData = await responseRes.json();

        if (responseRes.ok) {
          setAdminResponse(responseData);
        }
      } catch (err) {
        console.error('Fetch error', err);
      } finally {
        setLoaded(true);
      }
    };

    fetchData();
  }, [userEmail, date]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const submitted_at = new Date().toISOString().split('T')[0];

    const res = await fetch('/api/submit-report', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userEmail, date, text, submitted_at }),
    });

    if (res.ok) {
      setStatus('✅ Report saved.');
      setLastSavedText(text);
      setText('');
      alert("✅ Report saved.");
    } else {
      setStatus('❌ Failed to save report.');
      alert("Failed to save report.");
    }
  };

  if (!loaded) return <p className="loading-text">Loading report for {day}...</p>;

  return (
    <div className="daily-report-box">
      <h2>📋 Your Report for {day} ({date})</h2>

      <form onSubmit={handleSubmit} className="daily-report-form">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={3}
          className="daily-report-textarea"
          placeholder={`Write your feedback for ${day}...`}
        />
        <button type="submit" className="daily-report-btn">💾 Save Report</button>
      </form>

      {loaded && lastSavedText && (
        <div className="submitted-report user-report">
          <h3>📝 You have submitted:</h3>
          <p>{lastSavedText}</p>
        </div>
      )}

      {adminResponse && (
        <div className="submitted-report admin-response">
          <h3>🟢 Admin responded:</h3>
          <p>{adminResponse.response}</p>
          <small><em>{adminResponse.responded_at}</em></small>
        </div>
      )}

      {status && <p className="status-message">{status}</p>}
    </div>
  );
}
