import { initializeApp } from "https://www.gstatic.com/firebasejs/12.18.0/firebase-app.js";
import { 
  getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged 
} from "https://www.gstatic.com/firebasejs/12.18.0/firebase-auth.js";
import { 
  getDatabase, ref, set, get, push, update, child, query, orderByChild, equalTo 
} from "https://www.gstatic.com/firebasejs/12.18.0/firebase-database.js";

// Aapka Real Firebase Configuration
const firebaseConfig = {
  apiKey: "AIzaSyCwhS4sP6yBYDXp7zTuIvMlHwvmDyTwm_E",
  authDomain: "task-da7f4.firebaseapp.com",
  projectId: "task-da7f4",
  storageBucket: "task-da7f4.firebasestorage.app",
  messagingSenderId: "45853456445",
  appId: "1:45853456445:web:4d0fb1626a1398a3611254",
  measurementId: "G-7WYM4WKNQK",
  databaseURL: "https://task-da7f4-default-rtdb.firebaseio.com" // Realtime Database URL
};

// Initialize Firebase App & Services
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getDatabase(app);

// Mock Initial 6 Service Providers Data
const mockProviders = [
  { id: "p1", name: "Ahmed Raza", service: "Plumbing", location: "Karachi", experience: "5 Years", price: "$25/hr", rating: 4.8, image: "https://images.unsplash.com/photo-1540569014015-19a7be504e3a?auto=format&fit=crop&w=300&q=80" },
  { id: "p2", name: "Bilal Khan", service: "Electrical", location: "Lahore", experience: "8 Years", price: "$30/hr", rating: 4.9, image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=300&q=80" },
  { id: "p3", name: "Usman Ali", service: "Cleaning", location: "Islamabad", experience: "3 Years", price: "$15/hr", rating: 4.5, image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80" },
  { id: "p4", name: "Tariq Mahmood", service: "Carpentry", location: "Rawalpindi", experience: "10 Years", price: "$35/hr", rating: 4.7, image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80" },
  { id: "p5", name: "Hamza Sheikh", service: "AC Repair", location: "Karachi", experience: "6 Years", price: "$40/hr", rating: 4.6, image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=300&q=80" },
  { id: "p6", name: "Zubair Siddiqui", service: "Painting", location: "Lahore", experience: "4 Years", price: "$20/hr", rating: 4.4, image: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=300&q=80" }
];

let currentUser = null;
let userRole = null;
let selectedProvider = null;
let isLoginMode = true;

window.addEventListener('DOMContentLoaded', () => {
  renderProviders(mockProviders);
  showSlide(0);
  startAutoSlide();
});

// Authentication State Listener
onAuthStateChanged(auth, async (user) => {
  if (user) {
    currentUser = user;
    const userSnapshot = await get(ref(db, `users/${user.uid}`));
    userRole = userSnapshot.exists() ? userSnapshot.val().role : "customer";
    updateNavUI();
    if (userRole === "customer") switchTab("home");
    else switchTab("provider-dashboard");
  } else {
    currentUser = null;
    userRole = null;
    updateNavUI();
    switchTab("home");
  }
});

window.switchTab = (tabId) => {
  document.querySelectorAll('.page-section').forEach(sec => sec.classList.add('hidden'));
  document.getElementById(tabId).classList.remove('hidden');
  if (tabId === 'customer-dashboard') loadCustomerBookings();
  if (tabId === 'provider-dashboard') loadProviderBookings();
};

function updateNavUI() {
  const loginBtn = document.getElementById('nav-login');
  const custDash = document.getElementById('nav-cust-dash');
  const provDash = document.getElementById('nav-prov-dash');
  const logoutBtn = document.getElementById('nav-logout');

  if (currentUser) {
    loginBtn.classList.add('hidden');
    logoutBtn.classList.remove('hidden');
    if (userRole === 'customer') {
      custDash.classList.remove('hidden');
      provDash.classList.add('hidden');
    } else {
      provDash.classList.remove('hidden');
      custDash.classList.add('hidden');
    }
  } else {
    loginBtn.classList.remove('hidden');
    custDash.classList.add('hidden');
    provDash.classList.add('hidden');
    logoutBtn.classList.add('hidden');
  }
}

function renderProviders(list) {
  const grid = document.getElementById('providers-grid');
  grid.innerHTML = '';
  
  list.forEach(p => {
    const card = document.createElement('div');
    card.className = 'card provider-card';
    card.innerHTML = `
      <div>
        <img src="${p.image}" alt="${p.name}" class="provider-img" />
        <h3>${p.name}</h3>
        <span class="badge">${p.service}</span>
        <div class="details-line"><strong>Location:</strong> ${p.location}</div>
        <div class="details-line"><strong>Experience:</strong> ${p.experience}</div>
      </div>
      <div>
        <div class="price-rating">
          <span>${p.price}</span>
          <span>⭐ ${p.rating}</span>
        </div>
        <button class="btn btn-primary" onclick="openBooking('${p.id}')">View Profile & Book</button>
      </div>
    `;
    grid.appendChild(card);
  });
}

window.filterProviders = () => {
  const searchVal = document.getElementById('search-input').value.toLowerCase();
  const catVal = document.getElementById('category-filter').value;

  const filtered = mockProviders.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchVal) || p.service.toLowerCase().includes(searchVal);
    const matchesCat = catVal === 'All' || p.service === catVal;
    return matchesSearch && matchesCat;
  });

  renderProviders(filtered);
};

window.toggleAuthMode = () => {
  isLoginMode = !isLoginMode;
  document.getElementById('auth-title').innerText = isLoginMode ? 'Login' : 'Register';
  document.getElementById('auth-submit-btn').innerText = isLoginMode ? 'Login' : 'Register';
  document.querySelector('.toggle-auth').innerText = isLoginMode ? "Don't have an account? Register" : "Already have an account? Login";
};

window.handleAuth = async (e) => {
  e.preventDefault();
  const email = document.getElementById('auth-email').value;
  const password = document.getElementById('auth-password').value;
  const role = document.getElementById('auth-role').value;

  try {
    if (isLoginMode) {
      await signInWithEmailAndPassword(auth, email, password);
    } else {
      const res = await createUserWithEmailAndPassword(auth, email, password);
      // Realtime Database me user profiles save ho rahi hain
      await set(ref(db, `users/${res.user.uid}`), { email, role });
    }
  } catch (err) {
    alert("Auth Error: " + err.message);
  }
};

window.logout = () => signOut(auth);

window.openBooking = (providerId) => {
  if (!currentUser) {
    alert("Please login to book a service.");
    switchTab('auth');
    return;
  }
  if (userRole === 'provider') {
    alert("Providers cannot book services. Log in as a customer.");
    return;
  }

  selectedProvider = mockProviders.find(p => p.id === providerId);
  const card = document.getElementById('provider-info-card');
  card.innerHTML = `
    <div style="text-align: center;">
      <img src="${selectedProvider.image}" alt="${selectedProvider.name}" class="provider-details-img" />
      <h2>${selectedProvider.name}</h2>
      <span class="badge">${selectedProvider.service}</span>
    </div>
    <p><strong>Location:</strong> ${selectedProvider.location}</p>
    <p><strong>Experience:</strong> ${selectedProvider.experience}</p>
    <p><strong>Pricing:</strong> ${selectedProvider.price}</p>
    <p><strong>Rating:</strong> ⭐ ${selectedProvider.rating}</p>
  `;

  switchTab('provider-details');
};

// Realtime Database me Bookings Save karne ka function
window.handleBookingSubmit = async (e) => {
  e.preventDefault();
  
  const bookingsRef = ref(db, 'bookings');
  const newBookingRef = push(bookingsRef); // Unique Firebase Key generate karta hai
  
  const bookingData = {
    bookingId: "BK-" + Math.floor(100000 + Math.random() * 900000),
    customerId: currentUser.uid,
    customerEmail: currentUser.email,
    providerId: selectedProvider.id,
    providerName: selectedProvider.name,
    service: selectedProvider.service,
    date: document.getElementById('book-date').value,
    time: document.getElementById('book-time').value,
    location: document.getElementById('book-location').value,
    description: document.getElementById('book-description').value,
    status: "Pending",
    createdAt: new Date().toISOString()
  };

  try {
    await set(newBookingRef, bookingData);
    alert("Booking submitted! Tracking ID: " + bookingData.bookingId);
    document.getElementById('booking-form').reset();
    switchTab('customer-dashboard');
  } catch (err) {
    alert("Booking Error: " + err.message);
  }
};

// Customer ke Bookings load karne ka function
async function loadCustomerBookings() {
  const container = document.getElementById('customer-bookings-list');
  container.innerHTML = "Loading...";

  try {
    const snapshot = await get(ref(db, 'bookings'));
    container.innerHTML = "";

    if (!snapshot.exists()) {
      container.innerHTML = "<p>No bookings found.</p>";
      return;
    }

    let hasBookings = false;
    snapshot.forEach(childSnap => {
      const b = childSnap.val();
      const docId = childSnap.key;

      if (b.customerId === currentUser.uid) {
        hasBookings = true;
        const card = document.createElement('div');
        card.className = "booking-item";

        let reviewHTML = "";
        if (b.status === "Completed") {
          if (b.review) {
            reviewHTML = `<div class="review-box"><p><strong>Your Review:</strong> ⭐ ${b.review.rating}/5 - "${b.review.comment}"</p></div>`;
          } else {
            reviewHTML = `
              <div class="review-box">
                <h4>Leave a Review</h4>
                <select id="star-${docId}">
                  <option value="5">5 Stars</option>
                  <option value="4">4 Stars</option>
                  <option value="3">3 Stars</option>
                  <option value="2">2 Stars</option>
                  <option value="1">1 Star</option>
                </select>
                <input type="text" id="comment-${docId}" placeholder="Write a brief review..." />
                <button class="btn btn-primary" onclick="submitReview('${docId}')">Submit Review</button>
              </div>
            `;
          }
        }

        card.innerHTML = `
          <div class="booking-header">
            <strong>ID: ${b.bookingId}</strong>
            <span class="status-tag status-${b.status.toLowerCase().replace(' ', '-')}">${b.status}</span>
          </div>
          <p><strong>Provider:</strong> ${b.providerName} (${b.service})</p>
          <p><strong>Schedule:</strong> ${b.date} at ${b.time}</p>
          <p><strong>Location:</strong> ${b.location}</p>
          <p><strong>Details:</strong> ${b.description}</p>
          ${reviewHTML}
        `;
        container.appendChild(card);
      }
    });

    if (!hasBookings) {
      container.innerHTML = "<p>No bookings found.</p>";
    }
  } catch (err) {
    container.innerHTML = "<p>Error loading bookings: " + err.message + "</p>";
  }
}

// Provider Dashboard Bookings load karne ka function
async function loadProviderBookings() {
  const container = document.getElementById('provider-bookings-list');
  container.innerHTML = "Loading...";

  try {
    const snapshot = await get(ref(db, 'bookings'));
    container.innerHTML = "";

    if (!snapshot.exists()) {
      container.innerHTML = "<p>No incoming requests.</p>";
      return;
    }

    snapshot.forEach(childSnap => {
      const b = childSnap.val();
      const docId = childSnap.key;
      const card = document.createElement('div');
      card.className = "booking-item";

      let actions = "";
      if (b.status === "Pending") {
        actions = `
          <div class="action-buttons">
            <button class="btn btn-success" onclick="updateStatus('${docId}', 'Accepted')">Accept</button>
            <button class="btn btn-danger" onclick="updateStatus('${docId}', 'Rejected')">Reject</button>
          </div>
        `;
      } else if (b.status === "Accepted") {
        actions = `
          <div class="action-buttons">
            <button class="btn btn-warning" onclick="updateStatus('${docId}', 'In Progress')">Mark In Progress</button>
          </div>
        `;
      } else if (b.status === "In Progress") {
        actions = `
          <div class="action-buttons">
            <button class="btn btn-success" onclick="updateStatus('${docId}', 'Completed')">Mark Completed</button>
          </div>
        `;
      }

      card.innerHTML = `
        <div class="booking-header">
          <strong>ID: ${b.bookingId}</strong>
          <span class="status-tag status-${b.status.toLowerCase().replace(' ', '-')}">${b.status}</span>
        </div>
        <p><strong>Customer:</strong> ${b.customerEmail}</p>
        <p><strong>Service:</strong> ${b.service}</p>
        <p><strong>Schedule:</strong> ${b.date} at ${b.time}</p>
        <p><strong>Location:</strong> ${b.location}</p>
        <p><strong>Description:</strong> ${b.description}</p>
        ${actions}
      `;
      container.appendChild(card);
    });
  } catch (err) {
    container.innerHTML = "<p>Error loading requests: " + err.message + "</p>";
  }
}

// Status update karne ka function
window.updateStatus = async (docId, newStatus) => {
  try {
    await update(ref(db, `bookings/${docId}`), { status: newStatus });
    loadProviderBookings();
  } catch (err) {
    alert("Status Update Failed: " + err.message);
  }
};

// Customer Review Submit karne ka function
window.submitReview = async (docId) => {
  const rating = document.getElementById(`star-${docId}`).value;
  const comment = document.getElementById(`comment-${docId}`).value;

  try {
    await update(ref(db, `bookings/${docId}`), {
      review: { rating: Number(rating), comment }
    });
    alert("Review submitted!");
    loadCustomerBookings();
  } catch (err) {
    alert("Review submission failed: " + err.message);
  }
};

// AUTO HERO SLIDER LOGIC
let currentSlideIndex = 0;
let slideInterval;

function showSlide(index) {
  const slides = document.querySelectorAll('.slide');
  const dots = document.querySelectorAll('.dot');
  if (slides.length === 0) return;

  if (index >= slides.length) currentSlideIndex = 0;
  else if (index < 0) currentSlideIndex = slides.length - 1;
  else currentSlideIndex = index;

  slides.forEach((slide, i) => {
    slide.classList.remove('active');
    if (dots[i]) dots[i].classList.remove('active');
  });

  slides[currentSlideIndex].classList.add('active');
  if (dots[currentSlideIndex]) dots[currentSlideIndex].classList.add('active');
}

window.moveSlide = (direction) => {
  clearInterval(slideInterval);
  showSlide(currentSlideIndex + direction);
  startAutoSlide();
};

window.currentSlide = (index) => {
  clearInterval(slideInterval);
  showSlide(index);
  startAutoSlide();
};

function startAutoSlide() {
  slideInterval = setInterval(() => {
    showSlide(currentSlideIndex + 1);
  }, 4000);
}