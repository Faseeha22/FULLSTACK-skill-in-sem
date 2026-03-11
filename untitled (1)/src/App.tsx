/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';

const HospitalApp = () => {
  const [hospitals, setHospitals] = useState<any[]>([]);
  const [searchId, setSearchId] = useState('');
  const [searchResult, setSearchResult] = useState<any>(null);
  const [message, setMessage] = useState('');

  const fetchHospitals = async () => {
    try {
      const res = await fetch('/api/hospitals');
      const data = await res.json();
      setHospitals(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchHospitals();
  }, []);

  const handleInsert = async () => {
    const newHospital = {
      name: "City General Hospital",
      description: "A multi-specialty hospital",
      date: new Date().toISOString().split('T')[0],
      status: "Active"
    };

    try {
      const res = await fetch('/api/hospital', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newHospital)
      });
      const data = await res.json();
      setMessage("Inserted ID: " + data.id);
      fetchHospitals();
    } catch (err) {
      setMessage('Error');
    }
  };

  const handleView = async () => {
    if (!searchId) return;
    try {
      const res = await fetch(`/api/hospital/${searchId}`);
      if (res.ok) {
        const data = await res.json();
        setSearchResult(data);
        setMessage('Found!');
      } else {
        setSearchResult(null);
        setMessage('Not found');
      }
    } catch (err) {
      setMessage('Error');
    }
  };

  return (
    <div>
      <h1>Hospital Hibernate Project</h1>
      
      <div>
        <h3>Insert Record</h3>
        <button onClick={handleInsert}>Insert New Hospital</button>
      </div>

      <div>
        <h3>View Record</h3>
        <input 
          type="number" 
          placeholder="ID" 
          value={searchId} 
          onChange={(e) => setSearchId(e.target.value)} 
        />
        <button onClick={handleView}>View</button>
        {searchResult && (
          <pre>{JSON.stringify(searchResult, null, 2)}</pre>
        )}
      </div>

      <p>{message}</p>

      <h3>Database</h3>
      <table border={1}>
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {hospitals.map((h) => (
            <tr key={h.id}>
              <td>{h.id}</td>
              <td>{h.h_name}</td>
              <td>{h.h_status}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <hr />
      <h2>Java Code</h2>
      
      <h3>Hospital.java</h3>
      <pre>
{`package com.klef.fsad.exam;
import javax.persistence.*;
import java.util.Date;

@Entity
@Table(name = "hospital_table")
public class Hospital {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int id;
    private String name;
    private String description;
    private Date date;
    private String status;

    // Getters and Setters...
}`}
      </pre>

      <h3>ClientDemo.java</h3>
      <pre>
{`package com.klef.fsad.exam;
import org.hibernate.*;
import org.hibernate.cfg.Configuration;

public class ClientDemo {
    public static void main(String[] args) {
        SessionFactory factory = new Configuration().configure().buildSessionFactory();
        
        // Insert
        Session s1 = factory.openSession();
        Transaction tx = s1.beginTransaction();
        Hospital h = new Hospital();
        h.setName("City Hospital");
        s1.save(h);
        tx.commit();
        s1.close();

        // View
        Session s2 = factory.openSession();
        Hospital res = s2.get(Hospital.class, 1);
        System.out.println(res);
        s2.close();
    }
}`}
      </pre>

      <hr />
      <h2>Simulation Backend (server.ts)</h2>
      <pre>
{`import express from 'express';
import Database from 'better-sqlite3';

const db = new Database('fsadexam.db');
db.exec(\`
  CREATE TABLE IF NOT EXISTS hospital_table (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    h_name TEXT NOT NULL,
    h_description TEXT,
    h_date TEXT,
    h_status TEXT
  )
\`);

const app = express();
app.use(express.json());

// Insert
app.post('/api/hospital', (req, res) => {
  const { name, description, date, status } = req.body;
  const stmt = db.prepare('INSERT INTO hospital_table (h_name, h_description, h_date, h_status) VALUES (?, ?, ?, ?)');
  const info = stmt.run(name, description, date, status);
  res.json({ id: info.lastInsertRowid });
});

// View
app.get('/api/hospital/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM hospital_table WHERE id = ?').get(req.params.id);
  res.json(row || { message: 'Not found' });
});

app.listen(3000);`}
      </pre>
    </div>
  );
};

export default function App() {
  return <HospitalApp />;
}
