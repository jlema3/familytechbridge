// Family Tech Bridge - Frontend JavaScript

// Global variables
let selectedPricingType = null;

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeDatePicker();
    setupFormHandlers();
});

// Initialize date picker with minimum date as today
function initializeDatePicker() {
    const dateInput = document.getElementById('preferredDate');
    if (dateInput) {
        // Set minimum date to today
        const today = new Date();
        const todayString = today.toISOString().split('T')[0];
        dateInput.min = todayString;
        
        // Set default date to tomorrow
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        const tomorrowString = tomorrow.toISOString().split('T')[0];
        dateInput.value = tomorrowString;
    }
}

// Setup form event handlers
function setupFormHandlers() {
    const appointmentForm = document.getElementById('appointment-form');
    if (appointmentForm) {
        appointmentForm.addEventListener('submit', handleFormSubmit);
    }
}

// Show pricing section
function showPricing() {
    hideAllSections();
    document.getElementById('pricing-section').classList.remove('hidden');
    scrollToSection('pricing-section');
}

// Select pricing option and show booking form
function selectPricing(type) {
    selectedPricingType = type;
    
    hideAllSections();
    showBookingForm();
    
    // Pre-select the chosen pricing option
    const radioButton = document.querySelector(`input[name="sessionType"][value="${type}"]`);
    if (radioButton) {
        radioButton.checked = true;
    }
}

// Show booking form
function showBookingForm() {
    hideAllSections();
    document.getElementById('booking-section').classList.remove('hidden');
    scrollToSection('booking-section');
}

// Hide booking form
function hideBookingForm() {
    hideAllSections();
    scrollToSection('hero');
}

// Hide all sections
function hideAllSections() {
    const sections = ['pricing-section', 'booking-section', 'success-section'];
    sections.forEach(sectionId => {
        const section = document.getElementById(sectionId);
        if (section) {
            section.classList.add('hidden');
        }
    });
}

// Scroll to a specific section
function scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
}

// Handle tech issue selection change
function handleIssueChange() {
    const techIssueSelect = document.getElementById('techIssue');
    const otherIssueDiv = document.getElementById('other-issue');
    
    if (techIssueSelect.value === 'other') {
        otherIssueDiv.style.display = 'block';
        document.getElementById('otherIssueText').required = true;
    } else {
        otherIssueDiv.style.display = 'none';
        document.getElementById('otherIssueText').required = false;
    }
}

// Load available time slots for selected date
async function loadAvailableSlots() {
    const dateInput = document.getElementById('preferredDate');
    const timeSelect = document.getElementById('preferredTime');
    
    if (!dateInput.value) {
        return;
    }
    
    // Show loading state
    timeSelect.innerHTML = '<option value="">Loading available times...</option>';
    
    try {
        const response = await fetch(`/api/available-slots?date=${dateInput.value}`);
        const data = await response.json();
        
        // Clear previous options
        timeSelect.innerHTML = '<option value="">Select a time...</option>';
        
        if (data.slots && data.slots.length > 0) {
            data.slots.forEach(time => {
                const option = document.createElement('option');
                option.value = time;
                option.textContent = formatTime(time);
                timeSelect.appendChild(option);
            });
        } else {
            timeSelect.innerHTML = '<option value="">No slots available for this date</option>';
        }
    } catch (error) {
        console.error('Error loading time slots:', error);
        timeSelect.innerHTML = '<option value="">Error loading times. Please try again.</option>';
    }
}

// Format time for display
function formatTime(time) {
    const [hours, minutes] = time.split(':');
    const hour24 = parseInt(hours);
    const hour12 = hour24 === 0 ? 12 : hour24 > 12 ? hour24 - 12 : hour24;
    const ampm = hour24 >= 12 ? 'PM' : 'AM';
    return `${hour12}:${minutes} ${ampm}`;
}

// Handle form submission
async function handleFormSubmit(event) {
    event.preventDefault();
    
    const form = event.target;
    const formData = new FormData(form);
    const submitButton = form.querySelector('button[type="submit"]');
    
    // Disable submit button and show loading state
    const originalButtonText = submitButton.textContent;
    submitButton.disabled = true;
    submitButton.textContent = 'Booking Your Session...';
    
    try {
        // Prepare appointment data
        const appointmentData = {
            customerName: formData.get('customerName'),
            customerEmail: formData.get('customerEmail'),
            customerPhone: formData.get('customerPhone'),
            customerAge: formData.get('customerAge'),
            techIssue: formData.get('techIssue') === 'other' ? formData.get('otherIssueText') : formData.get('techIssue'),
            preferredDate: formData.get('preferredDate'),
            preferredTime: formData.get('preferredTime'),
            sessionType: formData.get('sessionType'),
            familyMemberName: formData.get('familyMemberName'),
            familyMemberEmail: formData.get('familyMemberEmail')
        };
        
        // Validate required fields
        if (!appointmentData.customerName || !appointmentData.customerEmail || 
            !appointmentData.customerPhone || !appointmentData.techIssue || 
            !appointmentData.preferredDate || !appointmentData.preferredTime || 
            !appointmentData.sessionType) {
            throw new Error('Please fill in all required fields');
        }
        
        // Submit appointment
        const response = await fetch('/api/appointments', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(appointmentData)
        });
        
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Failed to book appointment');
        }
        
        const result = await response.json();
        
        // Show success message
        showSuccessMessage(result, appointmentData);
        
    } catch (error) {
        console.error('Error booking appointment:', error);
        alert(`Error booking appointment: ${error.message}`);
    } finally {
        // Restore submit button
        submitButton.disabled = false;
        submitButton.textContent = originalButtonText;
    }
}

// Show success message with appointment details
function showSuccessMessage(result, appointmentData) {
    hideAllSections();
    
    const successSection = document.getElementById('success-section');
    const appointmentDetails = document.getElementById('appointment-details');
    
    // Format appointment details
    const appointmentDate = new Date(appointmentData.preferredDate);
    const formattedDate = appointmentDate.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
    
    const sessionTypeText = appointmentData.sessionType === 'monthly' ? 
        'Monthly Family Plan ($29/month)' : 'One-Time Session ($49)';
    
    appointmentDetails.innerHTML = `
        <div style="background: #f0fdf4; padding: 25px; border-radius: 10px; margin: 20px 0; text-align: left;">
            <h3 style="color: #059669; margin-bottom: 15px;">📅 Your Appointment Details</h3>
            <p><strong>Date:</strong> ${formattedDate}</p>
            <p><strong>Time:</strong> ${formatTime(appointmentData.preferredTime)}</p>
            <p><strong>Service:</strong> ${sessionTypeText}</p>
            <p><strong>Tech Issue:</strong> ${getIssueDisplayName(appointmentData.techIssue)}</p>
            <p><strong>Specialist:</strong> ${result.appointmentDetails.specialist}</p>
            ${result.zoomLink ? `<p><strong>Video Call Link:</strong> <a href="${result.zoomLink}" target="_blank">${result.zoomLink}</a></p>` : ''}
            <p style="margin-top: 15px; padding: 15px; background: #dbeafe; border-radius: 5px;">
                <strong>📧 Check your email!</strong> We've sent you a confirmation with all the details and your video call link.
            </p>
        </div>
    `;
    
    successSection.classList.remove('hidden');
    scrollToSection('success-section');
}

// Get display name for tech issue
function getIssueDisplayName(issue) {
    const issueMap = {
        'wifi-internet': 'WiFi or Internet Problems',
        'email-setup': 'Email Setup or Problems',
        'video-calling': 'Video Calling (Zoom, FaceTime, etc.)',
        'phone-tablet': 'Phone or Tablet Help',
        'computer-basics': 'Computer Basics',
        'printer-issues': 'Printer Problems',
        'app-installation': 'Installing or Using Apps',
        'online-safety': 'Online Safety & Scam Prevention',
        'photo-sharing': 'Photo Sharing & Storage'
    };
    
    return issueMap[issue] || issue;
}

// Utility function to format dates
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

// Error handling for network issues
window.addEventListener('online', function() {
    console.log('Connection restored');
});

window.addEventListener('offline', function() {
    console.log('Connection lost');
    alert('Your internet connection was lost. Please check your connection and try again.');
});
