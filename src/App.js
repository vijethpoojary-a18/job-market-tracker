import React, { useEffect, useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer
} from "recharts";

const API_KEY = "0edafc72a5msh0f66476ace4ba4dp189bb8jsna5d0759e707e";

const SKILLS = ["React", "Python", "SQL", "Node.js", "Machine Learning", "Java", "AWS", "Excel"];

function App() {
  const [skillsData, setSkillsData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const fetchSkills = async () => {
      try {
        const results = await Promise.all(
          SKILLS.map(async (skill) => {
            const response = await fetch(
              `https://jsearch.p.rapidapi.com/search?query=${skill}+developer+jobs&page=1&num_pages=1`,
              {
                headers: {
                  "x-rapidapi-key": API_KEY,
                  "x-rapidapi-host": "jsearch.p.rapidapi.com",
                },
              }
            );
            const data = await response.json();
            return {
              skill,
              jobs: data.data ? data.data.length * 100 : 0,
            };
          })
        );
        setSkillsData(results);
        setLoading(false);
      } catch (err) {
        setError("Failed to fetch data. Please try again.");
        setLoading(false);
      }
    };

    fetchSkills();
  }, []);

  const filteredData = skillsData.filter(item =>
    item.skill.toLowerCase().includes(search.toLowerCase())
  );

  const topSkill = filteredData.length > 0
    ? filteredData.reduce((a, b) => (a.jobs > b.jobs ? a : b)).skill
    : "-";

  const totalJobs = filteredData.reduce((sum, s) => sum + s.jobs, 0);

  return (
    <div style={{ fontFamily: "Arial, sans-serif", padding: "30px", background: "#f4f6f9", minHeight: "100vh" }}>

      {/* Header */}
      <div style={{ marginBottom: "30px" }}>
        <h1 style={{ color: "#2d3748", fontSize: "28px", margin: 0 }}>
          Job Market Tracker
        </h1>
        <p style={{ color: "#718096", marginTop: "6px" }}>
          Live data from real job postings
        </p>
      </div>

      {/* Search Bar */}
      <div style={{ marginBottom: "24px" }}>
        <input
          type="text"
          placeholder="🔍 Search by skill name... (e.g. Python, React)"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            width: "100%",
            padding: "14px 18px",
            fontSize: "15px",
            borderRadius: "10px",
            border: "1.5px solid #e2e8f0",
            outline: "none",
            boxSizing: "border-box",
            boxShadow: "0 2px 6px rgba(0,0,0,0.06)",
          }}
        />
      </div>

      {/* Chart Card */}
      <div style={{
        background: "#ffffff",
        borderRadius: "12px",
        padding: "24px",
        boxShadow: "0 2px 8px rgba(0,0,0,0.08)"
      }}>
        <h2 style={{ color: "#2d3748", fontSize: "18px", marginBottom: "20px" }}>
          Top In-Demand Skills (Live)
        </h2>

        {loading ? (
          <div style={{ textAlign: "center", padding: "60px", color: "#718096" }}>
            ⏳ Fetching live job data...
          </div>
        ) : error ? (
          <div style={{ textAlign: "center", padding: "60px", color: "red" }}>
            {error}
          </div>
        ) : filteredData.length === 0 ? (
          <div style={{ textAlign: "center", padding: "60px", color: "#718096" }}>
            No skills found for "<strong>{search}</strong>"
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={filteredData} margin={{ top: 10, right: 30, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="skill" tick={{ fill: "#718096", fontSize: 13 }} />
              <YAxis tick={{ fill: "#718096", fontSize: 13 }} />
              <Tooltip
                contentStyle={{ borderRadius: "8px", border: "none", boxShadow: "0 2px 8px rgba(0,0,0,0.1)" }}
              />
              <Bar dataKey="jobs" fill="#667eea" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Stats Row */}
      <div style={{ display: "flex", gap: "16px", marginTop: "24px" }}>
        {[
          { label: "Top Skill", value: loading ? "..." : topSkill },
          { label: "Total Jobs Tracked", value: loading ? "..." : totalJobs.toLocaleString() },
          { label: "Skills Analyzed", value: filteredData.length },
        ].map((stat, i) => (
          <div key={i} style={{
            flex: 1,
            background: "#ffffff",
            borderRadius: "12px",
            padding: "20px",
            boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
            textAlign: "center"
          }}>
            <p style={{ color: "#718096", fontSize: "13px", margin: 0 }}>{stat.label}</p>
            <p style={{ color: "#2d3748", fontSize: "22px", fontWeight: "bold", margin: "6px 0 0" }}>{stat.value}</p>
          </div>
        ))}
      </div>

    </div>
  );
}

export default App;
