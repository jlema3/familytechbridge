// Demo data for Family Tech Bridge MVP
const sqlite3 = require('sqlite3').verbose();
const { v4: uuidv4 } = require('uuid');

// Connect to database
const db = new sqlite3.Database('./family_tech_bridge.db');

console.log('🌉  Adding demo data to Family Tech Bridge...');

// Sample appointments data
const sampleAppointments = [
    {
        customerName: 'Margaret Thompson',
        customerEmail: 'margaret.thompson@email.com',
        customerPhone: '(555) 123-4567',
        customerAge: '71-75',
        techIssue: 'wifi-internet',
        preferredDate: '2024-08-06',
        preferredTime: '10:00',
        sessionType: 'monthly',
        familyMemberName: 'David Thompson',
        familyMemberEmail: 'david.thompson@email.com',
        status: 'confirmed'
    },
    {
        customerName: 'Robert Chen',
        customerEmail: 'robert.chen@email.com',
        customerPhone: '(555) 234-5678',
        customerAge: '76-80',
        techIssue: 'email-setup',
        preferredDate: '2024-08-07',
        preferredTime: '14:00',
        sessionType: 'one-time',
        familyMemberName: 'Lisa Chen',
        familyMemberEmail: 'lisa.chen@email.com',
        status: 'pending'
    },
    {
        customerName: 'Dorothy Williams',
        customerEmail: 'dorothy.williams@email.com',
        customerPhone: '(555) 345-6789',
        customerAge: '66-70',
        techIssue: 'video-calling',
        preferredDate: '2024-08-08',
        preferredTime: '11:00',
        sessionType: 'monthly',
        familyMemberName: '',
        familyMemberEmail: '',
        status: 'completed'
    },
    {
        customerName: 'Frank Rodriguez',
        customerEmail: 'frank.rodriguez@email.com',
        customerPhone: '(555) 456-7890',
        customerAge: '81+',
        techIssue: 'printer-issues',
        preferredDate: '2024-08-09',
        preferredTime: '15:00',
        sessionType: 'one-time',
        familyMemberName: 'Maria Rodriguez',
        familyMemberEmail: 'maria.rodriguez@email.com',
        status: 'confirmed'
    }
];

// Insert sample appointments
db.serialize(() => {
    console.log('📅 Adding sample appointments...');
    
    const stmt = db.prepare(`
        INSERT INTO appointments (
            id, customer_name, customer_email, customer_phone, customer_age,
            tech_issue, preferred_date, preferred_time, session_type,
            family_member_name, family_member_email, status, zoom_link, support_specialist
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    
    sampleAppointments.forEach((appointment, index) => {
        const appointmentId = uuidv4();
        const zoomLink = `https://zoom.us/j/${Math.floor(Math.random() * 1000000000)}`;
        
        stmt.run([
            appointmentId,
            appointment.customerName,
            appointment.customerEmail,
            appointment.customerPhone,
            appointment.customerAge,
            appointment.techIssue,
            appointment.preferredDate,
            appointment.preferredTime,
            appointment.sessionType,
            appointment.familyMemberName,
            appointment.familyMemberEmail,
            appointment.status,
            zoomLink,
            'Sarah Johnson'
        ]);
        
        console.log(`   ✅ ${appointment.customerName} - ${appointment.techIssue}`);
    });
    
    stmt.finalize();
    
    // Add some time slots for the next few days
    console.log('⏰ Adding available time slots...');
    
    const today = new Date();
    const timeSlots = ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00', '17:00'];
    
    const slotStmt = db.prepare('INSERT INTO time_slots (date, time, specialist_name) VALUES (?, ?, ?)');
    
    for (let i = 0; i < 7; i++) {
        const date = new Date(today);
        date.setDate(today.getDate() + i);
        const dateString = date.toISOString().split('T')[0];
        
        timeSlots.forEach(time => {
            // Mark some slots as unavailable (random)
            const available = Math.random() > 0.3; // 70% availability
            if (available) {
                slotStmt.run(dateString, time, 'Sarah Johnson');
            }
        });
    }
    
    slotStmt.finalize();
    
    console.log('   ✅ Time slots added for next 7 days');
    
    // Close database connection
    db.close((err) => {
        if (err) {
            console.error('❌ Error closing database:', err.message);
        } else {
            console.log('');
            console.log('🎉 Demo data setup complete!');
            console.log('');
            console.log('You can now:');
            console.log('1. Start the server with: npm run dev');
            console.log('2. Visit http://localhost:3000');
            console.log('3. View sample appointments at /api/appointments');
            console.log('');
        }
    });
});

// Handle errors
db.on('error', (err) => {
    console.error('❌ Database error:', err);
});
