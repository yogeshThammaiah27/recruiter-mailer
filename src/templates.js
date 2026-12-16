// Default email templates.
// Everything here is editable in the UI;
// edits are saved in the browser (localStorage) so they survive a refresh.

const details = `
<p><b>Additional Details:</b></p>
<ul>
  <li>Total Experience: <b>4.6+ years</b></li>
  <li>Current Company: <b>Capgemini</b> (Client: <b>Barclays</b>)</li>
  <li>Current CTC: <b>₹13 LPA</b></li>
  <li>Expected CTC: <b>₹26 LPA</b> (Negotiable)</li>
  <li>Notice Period: <b>60 days</b> (Negotiable)</li>
  <li>Current Location: <b>Bengaluru</b></li>
  <li>Reason for Job Change: <b>Upgrade skills and learn new technologies with proper career growth</b></li>
  <li> LinkedIn: <a href="https://www.linkedin.com/in/yogesh-thammaiah-21057b1a1">linkedin.com/in/yogesh-thammaiah-21057b1a1</a></li>
  <li>Portfolio: <a href="https://yogeshat.vercel.app/">yogeshat.vercel.app</a></li>
</ul>

<p>
  Please find my updated resume attached for your consideration.
  I would be glad to discuss how my experience aligns with your team’s needs.
</p>

<p>
  Kind regards,<br>
  <b>Yogesh A.T.</b><br>
  9482235245<br>

</p>
`;

const experience = `
<p>In my previous roles, I have:</p>
<ul>
  <li>Built and optimized <b>microservices-based architectures</b>.</li>
  <li>Designed and automated business workflows using <b>jBPM</b>.</li>
  <li>Integrated <b>Kafka</b> and <b>RabbitMQ</b> for asynchronous communication.</li>
  <li>Worked with <b>PostgreSQL</b> and <b>MySQL</b> databases.</li>
  <li>Tested and debugged REST APIs using <b>Insomnia</b>.</li>
  <li>Deployed containerized applications using <b>Docker</b>, <b>Kubernetes</b> and <b>OpenShift</b>.</li>
  <li>Implemented <b>CI/CD pipelines</b> and supported <b>cloud deployments on AWS</b>.</li>
</ul>
`;

export const DEFAULT_TEMPLATES = {
  java: {
    label: "Java Developer",
    subject: "Application for Java Developer Position",
    body: `<p>Dear Recruiter,</p>

<p>I hope this message finds you well.</p>

<p>
  I am writing to express my interest in the <b>Java Developer</b> position at your organization.
  I am currently working at <b>Capgemini</b> for the client <b>Barclays</b>.
  With <b>4.6+ years of experience</b> in designing and developing scalable backend solutions using
  <b>Java, Spring Boot, Hibernate, jBPM, PostgreSQL and MySQL</b>, I am confident in my ability to
  contribute effectively to your team.
</p>
${experience}${details}`,
  },
  fullstack: {
    label: "Java Full Stack Developer",
    subject: "Application for Java Full Stack Developer Position",
    body: `<p>Dear Recruiter,</p>

<p>I hope this message finds you well.</p>

<p>
  I am writing to express my interest in the <b>Java Full Stack Developer</b> position at your organization.
  I am currently working at <b>Capgemini</b> for the client <b>Barclays</b>.
  With <b>4.6+ years of experience</b> in designing and developing scalable applications using
  <b>Java, Spring Boot, Hibernate, jBPM, React.js, PostgreSQL and MySQL</b>, I am confident in my ability to
  contribute effectively to your team.
</p>
${experience}${details}`,
  },
};
