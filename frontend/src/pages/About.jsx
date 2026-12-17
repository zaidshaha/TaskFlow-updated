export default function About() {
  return (
    <div className="glass about">
      <h2>About TaskFlow</h2>
      <p>TaskFlow is a full-stack to-do app. The React (Vite) frontend talks to a Node/Express REST API that stores tasks in a JSON file.</p>
      <ul>
        <li>React 18 + React Router</li>
        <li>Express REST API (GET / POST / PATCH / DELETE)</li>
        <li>Persistent storage in tasks.json</li>
      </ul>
    </div>
  );
}
