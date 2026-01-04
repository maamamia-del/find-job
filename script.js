// 1. Import Firebase Functions (Do not touch this part)
import { initializeApp } from "https://www.gstatic.com/firebasejs/9.6.1/firebase-app.js";
import { getFirestore, collection, addDoc, onSnapshot, deleteDoc, doc } from "https://www.gstatic.com/firebasejs/9.6.1/firebase-firestore.js";

// ---------------------------------------------------------
// 2. PASTE YOUR CONFIG HERE
// Go to Firebase Console -> Project Settings -> General -> Your Apps
// Copy the lines between "const firebaseConfig = {" and "};"
// ---------------------------------------------------------
const firebaseConfig = {

  apiKey: "AIzaSyDLBDXdrTEW1Wgj7qXsKllbGlabkz44rw0",

  authDomain: "find-job-332d4.firebaseapp.com",

  projectId: "find-job-332d4",

  storageBucket: "find-job-332d4.firebasestorage.app",

  messagingSenderId: "197652913132",

  appId: "1:197652913132:web:e951de93275a4f05853ec9",

  measurementId: "G-1BVWN7PCKC"

};

// ---------------------------------------------------------

// 3. Initialize Database
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const jobsCollection = collection(db, "jobs");

// --- NAVIGATION LOGIC ---
window.showSection = function(id) {
    document.querySelectorAll('section').forEach(s => s.classList.add('hidden'));
    document.getElementById(id).classList.remove('hidden');
}

window.login = function(role) {
    document.getElementById('auth-section').classList.add('hidden');
    document.getElementById('logoutBtn').style.display = 'block';
    
    if(role === 'employer') {
        showSection('employer-section');
    } else {
        showSection('seeker-section');
    }
}

window.logout = function() {
    location.reload();
}

// --- EMPLOYER: POST JOB ---
const postForm = document.getElementById('postJobForm');
if(postForm){
    postForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const submitBtn = this.querySelector('button');
        submitBtn.textContent = "Posting...";
        submitBtn.disabled = true;

        try {
            await addDoc(jobsCollection, {
                company: document.getElementById('empCompany').value,
                city: document.getElementById('empCity').value,
                skill: document.getElementById('empSkill').value,
                exp: document.getElementById('empExp').value,
                salary: document.getElementById('empSalary').value,
                time: document.getElementById('empTime').value,
                agePref: document.getElementById('empAge').value,
                count: document.getElementById('empCount').value,
                timestamp: Date.now()
            });
            alert("Job Posted Successfully!");
            this.reset();
        } catch (e) {
            console.error("Error adding document: ", e);
            alert("Error: Check Console (F12)");
        } finally {
            submitBtn.textContent = "Post Job";
            submitBtn.disabled = false;
        }
    });
}

// --- REAL-TIME LISTENER (Automatic Updates) ---
onSnapshot(jobsCollection, (snapshot) => {
    let jobs = [];
    snapshot.docs.forEach(doc => {
        jobs.push({ ...doc.data(), id: doc.id });
    });
    
    // Sort by newest first
    jobs.sort((a, b) => b.timestamp - a.timestamp);

    renderJobs(jobs);
});

function renderJobs(jobs) {
    const html = jobs.map(job => `
        <div class="job-item">
            <div class="job-header">
                <span class="company-name">${job.company}</span>
                <span class="salary-tag">₹${job.salary}</span>
            </div>
            <div class="job-details">
                <div class="detail-row"><i class="fa-solid fa-location-dot"></i> ${job.city}</div>
                <div class="detail-row"><i class="fa-solid fa-clock"></i> ${job.time}</div>
                <div class="detail-row"><i class="fa-solid fa-users"></i> Need: ${job.count}</div>
                <div class="detail-row"><i class="fa-solid fa-user-graduate"></i> ${job.exp}</div>
            </div>
            <small>Req Skill: ${job.skill} | Age: ${job.agePref}</small>
            <br><br>
            <button class="btn primary" onclick="window.apply('${job.company}')">Apply / Call</button>
            <button class="btn secondary" style="margin-left:5px;" onclick="window.deleteJob('${job.id}')">Delete</button>
        </div>
    `).join('');

    const empList = document.getElementById('employerJobList');
    const seekerList = document.getElementById('seekerJobList');

    if(empList) empList.innerHTML = html;
    if(seekerList) seekerList.innerHTML = html;
}

// Global Actions
window.deleteJob = async function(id) {
    if(confirm("Delete this job permanently?")) {
        await deleteDoc(doc(db, "jobs", id));
    }
}

window.apply = function(company) {
    alert(`Application details sent to ${company}!`);
}