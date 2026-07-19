import React, { useState, useEffect } from 'react';
import { 
  Heart, LogOut, User, Package, TrendingUp, 
  PlusCircle, List, Truck, CheckCircle, MapPin, 
  Clock, Navigation, Check
} from 'lucide-react';
// Import your configured Supabase client
import { supabase } from './supabaseClient'; 

// --- MOCK DATA FOR UI ---
const INITIAL_DONATIONS = [
  { id: 1, donorName: 'Hotel Royale', foodDesc: 'Buffet Surplus (Rice, Chicken)', qty: 20, unit: 'kg', location: 'Bukit Bintang', expiry: 'Today, 11:00 PM', status: 'Available', recipientName: null, volunteerName: null },
  { id: 2, donorName: 'Fresh Mart', foodDesc: 'Mixed Vegetables', qty: 15, unit: 'kg', location: 'Petaling Jaya', expiry: 'Tomorrow, 10:00 AM', status: 'Requested', recipientName: 'Kechara Soup Kitchen', volunteerName: null },
];

export default function App() {
  //const [currentUser, setCurrentUser] = useState(null);
  const [currentUser, setCurrentUser] = useState(() => {
    const savedUser = localStorage.getItem('foodlink_user');
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const isLoggedIn = !!currentUser;
  //const [donations, setDonations] = useState(INITIAL_DONATIONS);
  const [donations, setDonations] = useState([]);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isRegistering, setIsRegistering] = useState(false);
  const [users, setUsers] = useState([]); // Added for Admin Management
  const [usersList, setUsersList] = useState([]);
  const [editingUser, setEditingUser] = useState(null); // Tracks who the admin is currently editing

  // Fetch users when admin logs in
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const { data, error } = await supabase.from('user_profiles').select('*');
        if (!error && data) setUsers(data);
      } catch (err) {
        console.error("Failed to fetch users", err);
      }
    };
    if (currentUser?.role === 'Admin') fetchUsers();
  }, [currentUser]);

  // Fetch donations from Supabase on component mount
  useEffect(() => {
    const fetchDonations = async () => {
      try {
        // Fetch donations and join with user_profiles to get the donor's name
        const { data, error } = await supabase
          .from('donations')
          .select(`
            *,
            donation_id,
            food_name,
            quantity,
            unit,
            pickup_address,
            expiry_datetime,
            status,
            user_profiles:donor_id ( full_name )
            deliveries:donation_id ( volunteer_id, status )
          `);

        if (error) throw error;

        if (data) {
          // Map database columns to the format your UI expects
          const formattedDonations = data.map(d => ({
            id: d.donation_id,
            donorName: d.user_profiles?.full_name || 'Unknown Donor',
            foodDesc: d.food_name,
            qty: d.quantity,
            unit: d.unit,
            location: d.pickup_address,
            expiry: d.expiry_datetime,
            status: d.status
          }));
          
          setDonations(formattedDonations);
        }
      } catch (err) {
        console.error("Failed to fetch donations:", err.message);
      }
    };

    fetchDonations(); // Trigger the fetch
  }, []);

    useEffect(() => {
    const fetchAllData = async () => {
      // We fetch fresh data from the database
      const { data } = await supabase
        .from('donations')
        .select(`
          *,
          donor:user_profiles!donor_id(full_name),
          deliveries(volunteer_id)
        `);
      
      if (data) setDonations(data);
    };
    
    if (currentUser) {
      fetchAllData();
    }
  }, [currentUser, activeTab]); // <--- Added [currentUser, activeTab] here!

  // Fetch data for admin editing users
  useEffect(() => {
    const fetchAllUsers = async () => {
      if (currentUser?.role === 'Admin' && activeTab === 'users') {
        const { data, error } = await supabase.from('user_profiles').select('*');
        if (data) setUsersList(data);
        if (error) console.error("Error fetching users:", error);
      }
    };
    fetchAllUsers();
  }, [currentUser, activeTab]);
  

  // 1. Donor adds food
  const handleAddDonation = async (e) => {
    e.preventDefault();
    try {
      const newDonationEntry = {
        donor_id: currentUser.user_id,
        food_name: e.target.foodDesc.value,
        quantity: e.target.qty.value,
        unit: e.target.unit.value,
        pickup_address: e.target.location.value,
        expiry_datetime: e.target.expiry.value,
        status: 'Available'
      };

      const { data, error } = await supabase.from('donations').insert([newDonationEntry]).select();
      if (error) throw error;

      const uiDonation = {
        id: data[0].donation_id,
        donorName: currentUser.name, 
        foodDesc: data[0].food_name,
        qty: data[0].quantity,
        unit: data[0].unit,
        location: data[0].pickup_address,
        expiry: data[0].expiry_datetime,
        status: data[0].status
      };

      setDonations([uiDonation, ...donations]);
      alert("Donation posted successfully!");
      e.target.reset();
      setActiveTab('dashboard');
    } catch (err) {
      alert("Error: " + err.message);
    }
  };

  // 2. NGO requests food
  const handleRequestFood = async (donationId) => {
    try {
      // 1. Insert the request into the 'requests' table
      const { error: requestError } = await supabase
        .from('requests')
        .insert([{
          donation_id: donationId,
          ngo_id: currentUser.user_id,
          status: 'Pending'
        }]);

      if (requestError) throw requestError;

      // 2. Update the donation status to 'Requested'
      const { error: updateError } = await supabase
        .from('donations')
        .update({ status: 'Requested' })
        .eq('donation_id', donationId);

      if (updateError) throw updateError;

      // 3. Update the UI state
      const updatedDonations = donations.map(d => 
        d.id === donationId ? { 
          ...d, 
          status: 'Requested', 
          recipientName: currentUser.name // <--- ADD THIS LINE
        } : d
      );
      setDonations(updatedDonations);
      
      alert("Food requested successfully! Database updated.");
    } catch (err) {
      console.error("Supabase Error:", err);
      alert("Failed to request food: " + err.message);
    }
  };

  // 3. Volunteer accepts a delivery
  const handleAcceptDelivery = async (donationId) => {
    // Safety check
    if (!currentUser?.user_id) {
      alert("Error: You are not logged in correctly.");
      return;
    }
    if (!donationId) {
      alert("Error: Invalid Donation ID.");
      return;
    }
    try {
      // 1. Insert the delivery record into Supabase
      const { error: deliveryError } = await supabase
        .from('deliveries')
        .insert([{
          donation_id: donationId,
          volunteer_id: currentUser.user_id,
          status: 'In Transit'
        }]);

      if (deliveryError) throw deliveryError;

      // 2. Update the donation status as well
      const { error: updateError } = await supabase
        .from('donations')
        .update({ status: 'In Transit' })
        .eq('donation_id', donationId);

      if (updateError) throw updateError;

      // 3. Update local state
      const updatedDonations = donations.map(donation => 
        donation.id === donationId ? { ...donation, status: 'In Transit' } : donation
      );
      setDonations(updatedDonations);
      
      alert("Delivery accepted! Record created in database.");
    } catch (err) {
      alert("Error accepting delivery: " + err.message);
    }
  };

  // 4. Volunteer completes a delivery
  const handleCompleteDelivery = async (donationId) => {
    try {
      // 1. Update the status in the database
      const { error } = await supabase
        .from('donations')
        .update({ status: 'Delivered' }) // This removes it from the 'Requested' list!
        .eq('donation_id', donationId);

      if (error) throw error;

      // 2. Update local state so UI refreshes immediately
      //const updatedDonations = donations.map(d => 
      //  d.id === donationId ? { ...d, status: 'Delivered' } : d
      //);
      const { data } = await supabase.from('donations').select('*, deliveries(*)');
      if (data) setDonations(data);
      // setDonations(updatedDonations);
      
      alert("Awesome job! Delivery completed.");
    } catch (err) {
      alert("Error completing delivery: " + err.message);
    }
  };

  // --- NEW: Registration Function (with Password) ---
  const handleSignUp = async (e) => {
    e.preventDefault();
    const newUser = {
      full_name: e.target.full_name.value,
      email: e.target.email.value.trim().toLowerCase(),
      password: e.target.password.value, // Now saving the password
      role: e.target.role.value,
      organization_name: e.target.org.value || null
    };

    try {
      const { error } = await supabase.from('user_profiles').insert([newUser]);
      if (error) throw error;
      alert("Registration successful! Please login.");
      setIsRegistering(false);
    } catch(err) {
      alert("Error: " + err.message);
    }
  };

  // --- NEW: Email & Password Login ---
  const handleLogin = async (e) => {
    e.preventDefault(); // Prevents the page from refreshing when the form submits
    const email = e.target.email.value.trim().toLowerCase();
    const password = e.target.password.value;

    try {
      // Look for the user matching BOTH email and password
      const { data, error } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('email', email)
        .eq('password', password);

      if (error) throw error;

      if (data && data.length > 0) {
        const user = data[0];
        // The magic happens here! We set the role based on what the database says.
        setCurrentUser({ 
          name: user.full_name, 
          role: user.role, 
          user_id: user.user_id 
        });
        setActiveTab('dashboard'); // Always start at the dashboard
        // After successful login
        localStorage.setItem('foodlink_user', JSON.stringify(user));
      } else {
        alert("Invalid email or password! Please try again or register.");
      }
    } catch (err) {
      alert("Login failed: " + err.message);
    }
  };

  const handleUpdateProfile = async (e, targetUserId = null) => {
    e.preventDefault();
    const userIdToUpdate = targetUserId || currentUser.user_id;

    try { // Good practice to use try/catch with async functions!
    const { error } = await supabase
      .from('user_profiles')
      .update({ 
        full_name: e.target.full_name.value,
        organization_name: e.target.org?.value || null
      })
      .eq('user_id', userIdToUpdate);
    
    if (error) throw error;
    
    alert("Profile updated successfully!");
    if (!targetUserId) setCurrentUser({...currentUser, name: e.target.full_name.value});
  } catch (err) {
    alert("Error updating: " + err.message);
  }
};

  // Admin edit details of users
  const handleAdminUpdateUser = async (e) => {
  e.preventDefault();
  
  const updatedData = {
    full_name: e.target.full_name.value,
    role: e.target.role.value,
    organization_name: e.target.org.value || null
  };

  const { error } = await supabase
    .from('user_profiles')
    .update(updatedData)
    .eq('user_id', editingUser.user_id);
  
  if (error) {
    alert("Error updating user: " + error.message);
  } else {
    alert("User updated successfully!");
    setEditingUser(null); // Close the edit form
    
    // Refresh the table with new data
    const { data } = await supabase.from('user_profiles').select('*');
    if (data) setUsersList(data);
  }
};

  // check date validity
  const formatExpiry = (dateString) => {
    if (!dateString) return "No date";
    const date = new Date(dateString);
    // Check if the date is actually valid
    if (isNaN(date.getTime())) return "Check date"; 
    
    return date.toLocaleString([], { 
      day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' 
    });
  };

  // Dashboard data view
  // 1. Total Meals Rescued (Sum of all 'Delivered' donations)
  const totalRescued = donations
    .filter(d => d.status === 'Delivered')
    .reduce((sum, d) => sum + (Number(d.quantity) || 0), 0);

  // 2. Active Donations (Count of 'Available' donations)
  const activeDonationsCount = donations.filter(d => d.status === 'Available').length;

  // 3. Deliveries Today (Count of donations where status is 'In Transit' OR 'Delivered' today)
  const deliveriesToday = donations.filter(d => 
    (d.status === 'In Transit' || d.status === 'Delivered')
  ).length;


  // ==========================================
  // 1. LOGIN SCREEN 
  // ==========================================
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        {isRegistering ? (
          <form onSubmit={handleSignUp} className="bg-white p-8 rounded-2xl shadow-xl max-w-sm w-full space-y-4">
            <h2 className="text-xl font-bold">Join FoodLink</h2>
            <input name="full_name" placeholder="Full Name" required className="w-full p-2 border rounded" />
            <input name="email" type="email" placeholder="Email" required className="w-full p-2 border rounded" />
            <input name="password" type="password" placeholder="Create Password" required className="w-full p-2 border rounded" />
            <select name="role" className="w-full p-2 border rounded">
              <option value="Donor">Donor</option>
              <option value="NGO">NGO</option>
              <option value="Volunteer">Volunteer</option>
            </select>
            <input name="org" placeholder="Org Name (Optional)" className="w-full p-2 border rounded" />
            <button type="submit" className="w-full py-2 bg-blue-600 text-white rounded font-bold hover:bg-blue-700 transition">Register Account</button>
            <button type="button" onClick={() => setIsRegistering(false)} className="w-full text-sm text-gray-500 hover:underline">Back to Login</button>
          </form>
        ) : (
          <div className="bg-white p-8 rounded-2xl shadow-xl max-w-sm w-full text-center border border-gray-100">
            <div className="bg-blue-600 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6 shadow-md">
              <Heart className="text-white" size={32} />
            </div>
            <h1 className="text-2xl font-bold mb-2 text-gray-800">FoodLink</h1>
            <p className="text-gray-500 mb-8 text-sm">Enter your credentials to continue</p>
            
            <form onSubmit={handleLogin} className="space-y-4 text-left">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                <input name="email" type="email" required placeholder="you@example.com" className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                <input name="password" type="password" required placeholder="••••••••" className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
              </div>
              <button type="submit" className="w-full py-3 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 transition shadow-sm mt-2">
                Sign In
              </button>
            </form>
            <button onClick={() => setIsRegistering(true)} className="mt-6 w-full text-blue-600 text-sm font-semibold hover:underline">
              Don't have an account? Sign Up
            </button>
          </div>
        )}
      </div>
    );
  }

  // ==========================================
  // 2. MAIN DASHBOARD LAYOUT
  // ==========================================
  return (
    <div className="min-h-screen bg-gray-100 flex flex-col md:flex-row">
      
      {/* --- SIDEBAR --- */}
      <aside className="w-full md:w-64 bg-white border-r shadow-sm flex flex-col">
        <div className="p-6 border-b flex items-center gap-3">
          <div className="bg-blue-600 p-2 rounded-lg text-white">
            <Heart size={24} />
          </div>
          <span className="text-xl font-bold text-gray-800">FoodLink</span>
        </div>
        
        <div className="p-4 flex-1">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4">Menu</p>
          <nav className="space-y-2">
            <button onClick={() => setActiveTab('dashboard')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition ${activeTab === 'dashboard' ? 'bg-blue-50 text-blue-700 font-semibold' : 'text-gray-600 hover:bg-gray-50'}`}>
              <TrendingUp size={20} /> Dashboard
            </button>
            
            {/* Dynamic Buttons based on Role */}
            {currentUser.role === 'Donor' && (
              <>
                <button onClick={() => setActiveTab('add')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition ${activeTab === 'add' ? 'bg-blue-50 text-blue-700 font-semibold' : 'text-gray-600 hover:bg-gray-50'}`}>
                  <PlusCircle size={20} /> Donate Food
                </button>
                <button onClick={() => setActiveTab('profile')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition ${activeTab === 'profile' ? 'bg-blue-50 text-blue-700 font-semibold' : 'text-gray-600 hover:bg-gray-50'}`}>
                  <User size={20} /> Edit My Profile
                </button>
              </>
            )}

            {currentUser.role === 'NGO' && (
              <>
                <button onClick={() => setActiveTab('browse')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition ${activeTab === 'browse' ? 'bg-blue-50 text-blue-700 font-semibold' : 'text-gray-600 hover:bg-gray-50'}`}>
                  <List size={20} /> Browse Donations
                </button>
                <button onClick={() => setActiveTab('profile')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition ${activeTab === 'profile' ? 'bg-blue-50 text-blue-700 font-semibold' : 'text-gray-600 hover:bg-gray-50'}`}>
                  <User size={20} /> Edit My Profile
                </button>
              </>
            )}

            {currentUser.role === 'Volunteer' && (
              <>
                <button onClick={() => setActiveTab('deliveries')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition ${activeTab === 'deliveries' ? 'bg-blue-50 text-blue-700 font-semibold' : 'text-gray-600 hover:bg-gray-50'}`}>
                  <Truck size={20} /> Active Deliveries
                </button>
                <button onClick={() => setActiveTab('profile')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition ${activeTab === 'profile' ? 'bg-blue-50 text-blue-700 font-semibold' : 'text-gray-600 hover:bg-gray-50'}`}>
                  <User size={20} /> Edit My Profile
                </button>
              </>
            )}

            {currentUser.role === 'Admin' && (
              <>
                <button onClick={() => setActiveTab('users')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition ${activeTab === 'users' ? 'bg-blue-50 text-blue-700 font-semibold' : 'text-gray-600 hover:bg-gray-50'}`}>
                  <User size={20} /> Manage Users
                </button>
                <button onClick={() => setActiveTab('profile')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition ${activeTab === 'profile' ? 'bg-blue-50 text-blue-700 font-semibold' : 'text-gray-600 hover:bg-gray-50'}`}>
                  <User size={20} /> Edit My Profile
                </button>
              </>
            )}
          </nav>
        </div>

        {/* User Profile Area */}
        <div className="p-4 border-t border-gray-100">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-gray-200 p-2 rounded-full"><User size={20} /></div>
            <div>
              <p className="text-sm font-semibold text-gray-800">{currentUser.name}</p>
              <p className="text-xs text-gray-500 font-bold uppercase">{currentUser.role}</p>
            </div>
          </div>
          <button onClick={() => setCurrentUser(null)} className="w-full flex items-center gap-2 justify-center px-4 py-2 text-sm text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition">
            <LogOut size={16} /> Logout
          </button>
        </div>
      </aside>

      {/* --- MAIN CONTENT AREA --- */}
      <main className="flex-1 p-6 md:p-8 overflow-y-auto">
        
        {/* VIEW 1: DASHBOARD (Home) */}
        {activeTab === 'dashboard' && (
          <div className="max-w-6xl mx-auto">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Welcome back, {currentUser.name}</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
              <div className="p-4 bg-green-100 text-green-600 rounded-full"><Package size={24}/></div>
              <div>
                <p className="text-gray-500 text-sm">Total Meals Rescued</p>
                <h4 className="text-2xl font-bold text-gray-900">{totalRescued}</h4>
              </div>
            </div>
            
            {/* Active Donations Button KIV */}
            <button 
              onClick={() => setActiveTab('ActiveDonations')} 
              className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4 w-full text-left transition hover:shadow-md hover:border-blue-200"
            >
              <div className="p-4 bg-blue-100 text-blue-600 rounded-full"><Heart size={24}/></div>
              <div>
                <p className="text-gray-500 text-sm">Active Donations</p>
                <h4 className="text-2xl font-bold text-gray-900">{activeDonationsCount}</h4>
              </div>
            </button>
            
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
              <div className="p-4 bg-purple-100 text-purple-600 rounded-full"><Truck size={24}/></div>
              <div>
                <p className="text-gray-500 text-sm">Deliveries Today</p>
                <h4 className="text-2xl font-bold text-gray-900">{deliveriesToday}</h4>
              </div>
            </div>
          </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h3 className="text-lg font-bold text-gray-800 mb-4">Recent Platform Activity</h3>
              <div className="space-y-4">
                {donations.slice(0, 5).map((item) => (
                  <div key={item.donation_id} className="p-4 bg-gray-50 rounded-lg flex items-center gap-4 border border-gray-100">
                    <div className="text-green-600"><CheckCircle size={20} /></div>
                    <div>
                      <p className="text-sm font-medium text-gray-800">
                        {item.status === 'Available' 
                          ? `${item.donor?.full_name || 'Donor'} posted ${item.food_name}` 
                          : `${item.food_name} is currently ${item.status}`
                        }
                      </p>
                      <p className="text-xs text-gray-500 font-medium">Status: {item.status}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* VIEW 2: DONOR ADD DONATION */}
        {activeTab === 'add' && currentUser.role === 'Donor' && (
          <div className="max-w-2xl mx-auto">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8">
              <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                <Heart className="text-blue-600"/> Create Food Donation
              </h2>
              <form onSubmit={handleAddDonation} className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Food Description</label>
                  <input name="foodDesc" type="text" placeholder="e.g. Nasi Goreng" required className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Quantity</label>
                    <input name="qty" type="number" required className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Unit</label>
                    <select name="unit" className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none">
                      <option>kg</option>
                      <option>portions/packs</option>
                      <option>boxes</option>
                      <option>others (state at description)</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Pickup Location</label>
                  <input name="location" type="text" defaultValue={currentUser.name + " Premises"} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Safe to consume until</label>
                  <input name="expiry" type="datetime-local" required className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none" />
                </div>
                <button type="submit" className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg transition mt-4 shadow-sm">
                  Publish Donation Listing
                </button>
              </form>
            </div>
          </div>
        )}

        {/* VIEW 3: NGO BROWSE DONATIONS */}
        {activeTab === 'browse' && currentUser.role === 'NGO' && (
          <div className="max-w-5xl mx-auto">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Available Food Donations</h2>
            
            {donations.filter(d => d.status === 'Available').length === 0 ? (
              <div className="text-center p-12 bg-white rounded-xl shadow-sm border border-gray-100">
                <Package className="mx-auto text-gray-300 mb-4" size={48} />
                <p className="text-gray-500">No food is currently available. Check back soon!</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {donations
                  .filter(d => activeTab === 'ActiveDonations' ? d.status === 'Available' : true)
                  .map(donation => (
                  <div key={donation.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition">
                    
                    {/*Google Maps Embed for Location*/}
                    <div className="h-40 w-full bg-gray-100 border-b border-gray-100 relative group">
                      {donation.pickup_address ? (
                        <iframe 
                          width="100%" 
                          height="100%" 
                          style={{ border: 0 }} 
                          src={`https://www.google.com/maps?q=${encodeURIComponent(donation.pickup_address)}&output=embed`}
                          title="Map"
                        />
                      ) : (
                        <div className="flex items-center justify-center h-full text-gray-400 text-sm">
                          Address not found
                        </div>
                      )}
                    </div>
                    
                    <div className="p-5">
                      {/* Donor Name Enhancement */}
                      <p className="text-sm font-bold text-gray-900 mb-1">{donation.donor?.full_name || 'Donor'}</p>
                      <h3 className="text-lg font-bold text-gray-800 mb-2 line-clamp-1">{donation.food_name}</h3>
                      
                      {/* Amount Enhancement */}
                      <div className="mb-4">
                        <span className="text-sm font-semibold text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
                          {donation.quantity} {donation.unit}
                        </span>
                      </div>

                      <p className="text-sm text-gray-600 mb-2 line-clamp-2">{donation.pickup_address}</p>
                      <p className="text-sm text-red-500 font-medium mb-4">Exp: {formatExpiry(donation.expiry_datetime)}</p>
                      <button 
                        onClick={() => handleRequestFood(donation.donation_id)}
                        className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition shadow-sm">
                        Request Food
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* VIEW 4: VOLUNTEER DELIVERIES */}
        {activeTab === 'deliveries' && currentUser.role === 'Volunteer' && (
          <div className="max-w-5xl mx-auto">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Active Deliveries</h2>
            
            <div className="space-y-8">
              <div>
                <h3 className="text-lg font-bold text-gray-700 mb-4 flex items-center gap-2">
                  <Navigation className="text-blue-500" /> Available Delivery Jobs
                </h3>
                {donations.filter(d => d.status === 'Requested').length === 0 ? (
                  <div className="bg-white p-6 rounded-xl border text-center text-gray-500 shadow-sm">
                    No pending deliveries right now. You're all caught up!
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {donations.filter(d => d.status === 'Requested').map((job) => (
                      <div key={job.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 border-l-4 border-l-amber-400">
                        
                        {/*Delivery Map Embed*/}
                        <a 
                          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(job.location)}`} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="block h-40 w-full bg-blue-50 flex items-center justify-center text-blue-600 font-bold hover:bg-blue-100 transition border-b border-gray-200"
                        >
                          <div className="flex flex-col items-center gap-2">
                            <span>📍 Click to View Pickup Location</span>
                            <span className="text-xs font-normal text-blue-400 underline">Opens in New Tab</span>
                          </div>
                        </a>                        
                        <div className="flex justify-between items-start mb-3">
                          <span className="bg-amber-100 text-amber-700 text-xs font-bold px-3 py-1 rounded-full uppercase">Needs Driver</span>
                        </div>
                        <h4 className="text-lg font-bold text-gray-900 mb-3">{job.food_name} ({job.quantity})</h4>
                        <div className="space-y-2 mb-5 text-sm text-gray-600">
                          <p className="flex items-center gap-2"><MapPin size={16} className="text-red-400" /> <strong>Pickup:</strong> {job.user_profiles?.full_name || 'Donor'} ({job.location})</p>
                          <p className="flex items-center gap-2"><Navigation size={16} className="text-blue-400" /> <strong>Dropoff:</strong> {job.recipientName || 'NGO Partner'}</p>
                        </div>
                        <button onClick={() => handleAcceptDelivery(job.donation_id)} className="w-full py-2 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-lg transition">
                          Accept Delivery Job
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <h3 className="text-lg font-bold text-gray-700 mb-4 flex items-center gap-2">
                  <Truck className="text-purple-500" /> My Current Route
                </h3>
                {donations.filter(d => 
                  d.status === 'In Transit' && 
                  d.deliveries?.some(del => del.volunteer_id === currentUser.user_id)
                ).length === 0 ? (
                  <div className="bg-gray-50 p-6 rounded-xl border border-dashed border-gray-300 text-center text-gray-500">
                    You haven't accepted any jobs yet today.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {donations
                      .filter(d => 
                        d.status === 'In Transit' && 
                        d.deliveries?.some(del => del.volunteer_id === currentUser.user_id)
                      )
                      .map((job) => (
                        <div key={job.donation_id} className="bg-purple-50 p-5 rounded-xl border border-purple-200 shadow-sm flex items-center justify-between">
                          <div>
                            <p className="font-bold text-gray-900">{job.food_name}</p>
                            <p className="text-sm text-gray-600">Pickup: {job.pickup_address}</p>
                          </div>
                          <button 
                            onClick={() => handleCompleteDelivery(job.donation_id)} 
                            className="px-4 py-2 bg-purple-600 text-white font-bold rounded-lg hover:bg-purple-700"
                          >
                            Mark Delivered
                          </button>
                        </div>
                      ))
                    }
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* VIEW 5: ADMIN MANAGE USERS */}
        {activeTab === 'users' && currentUser.role === 'Admin' && (
          <div className="max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Manage System Users</h2>
            
            {/* If Admin is editing someone, show the form. Otherwise, show the table. */}
            {editingUser ? (
              <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-xl font-bold">Editing User: {editingUser.full_name}</h3>
                  <button onClick={() => setEditingUser(null)} className="text-gray-500 hover:text-red-500">Cancel</button>
                </div>
                
                <form onSubmit={handleAdminUpdateUser} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Full Name</label>
                    <input name="full_name" defaultValue={editingUser.full_name} required className="w-full p-2 border rounded mt-1" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Role</label>
                    <select name="role" defaultValue={editingUser.role} className="w-full p-2 border rounded mt-1">
                      <option value="Donor">Donor</option>
                      <option value="NGO">NGO</option>
                      <option value="Volunteer">Volunteer</option>
                      <option value="Admin">Admin</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Organization Name</label>
                    <input name="org" defaultValue={editingUser.organization_name || ''} className="w-full p-2 border rounded mt-1" />
                  </div>
                  <button type="submit" className="w-full py-2 bg-blue-600 text-white rounded font-bold hover:bg-blue-700">
                    Save User Changes
                  </button>
                </form>
              </div>
            ) : (
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50 border-b">
                      <th className="p-4 font-semibold text-gray-600 text-sm">User Name</th>
                      <th className="p-4 font-semibold text-gray-600 text-sm">Role</th>
                      <th className="p-4 font-semibold text-gray-600 text-sm">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {usersList.map(user => (
                      <tr key={user.user_id} className="border-b hover:bg-gray-50 transition">
                        <td className="p-4 font-medium">{user.full_name} <br/><span className="text-xs text-gray-400">{user.email}</span></td>
                        <td className="p-4">
                          <span className={`text-xs font-bold px-2 py-1 rounded uppercase
                            ${user.role === 'Donor' ? 'bg-green-100 text-green-700' : 
                              user.role === 'NGO' ? 'bg-blue-100 text-blue-700' : 
                              user.role === 'Volunteer' ? 'bg-purple-100 text-purple-700' : 
                              'bg-gray-200 text-gray-800'}`}>
                            {user.role}
                          </span>
                        </td>
                        <td className="p-4">
                          <button 
                            onClick={() => setEditingUser(user)} 
                            className="text-blue-600 font-medium text-sm hover:underline"
                          >
                            Edit
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* VIEW 6: EDIT PROFILE */}
        {activeTab === 'profile' && (
          <div className="max-w-2xl mx-auto">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Edit Profile</h2>
            <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100">
              <form onSubmit={handleUpdateProfile} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Full Name</label>
                  <input name="full_name" defaultValue={currentUser.name} className="w-full p-2 border rounded mt-1" />
                </div>
                <button type="submit" className="w-full py-2 bg-blue-600 text-white rounded font-bold hover:bg-blue-700">
                  Save Changes
                </button>
              </form>
            </div>
          </div>
        )}
        
      </main>
    </div>
  );
}