import React, { useState, useEffect } from "react";
import {
  Home,
  Users,
  FlaskConical,
  UserCheck,
  UserPlus,
  LogOut,
  User,
  Bell,
  Activity,
  Bed,
  Calendar,
  TrendingUp,
  AlertTriangle,
  Clock,
  Search,
  Filter,
  Plus,
  Heart,
  Stethoscope,
  Building,
  PanelLeft,
  Phone,
  Mail,
  Scale,
  IdCard,
  MapPin,
} from "lucide-react";
import { toast } from "sonner";
import { logoutUser } from "../services/logoutService";
import { useNavigate } from "react-router-dom";
import { getHospital, updateHospitalProfile } from "../services/hospitalsServices";
import { getPatientsByHospital } from "../services/hospitalsServices";
import DrPatientsListByHospital from "../component/DrPatientsListByHospital";
import { getAllHospitalPatients } from "../services/hospitalsServices";
import { getAllAssistantsForHospital } from "../services/hospitalsServices";
import AllAssistants from "../component/AllAssistants";
import { staticHospitalDoctors, staticHospitalPatients } from "../data/staticDashboardData";

const HospitalDashboard = () => {
  const [activeTab, setActiveTab] = useState("home");
  const [notifications, setNotifications] = useState(5);
  const [toggleSideBar, setToggleSideBar] = useState(false);
  const [userData, setUserData] = useState(null);
  const [profileForm, setProfileForm] = useState({ name: "", phone: "", address: "", licenseNumber: "", longitude: "", latitude: "" });
  const [savingProfile, setSavingProfile] = useState(false);
  const [doctorsPatientsData, setDoctorsPatientsData] = useState([]);
  const [AllPatients, setAllPatients] = useState([]);
  const [allAssistants, setAllAssistants] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [patientsLength, setPatientsLength] = useState(0);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setToggleSideBar(false);
      } else {
        setToggleSideBar(true);
      }
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const navigate = useNavigate();

  const getHospitalProfile = async () => {
    try {
      const response = await getHospital();
      if (response) {
        setUserData(response.hospital);
        setProfileForm({
          name: response.hospital.name || "",
          phone: response.hospital.phone || "",
          address: response.hospital.address || "",
          licenseNumber: response.hospital.licenseNumber || "",
          longitude: response.hospital.location?.coordinates?.[0] ?? "",
          latitude: response.hospital.location?.coordinates?.[1] ?? "",
        });
      }
    } catch (error) {
      console.log("Error in fetching profile", error);
    }
  };

  const handleProfileSave = async (event) => {
    event.preventDefault();
    setSavingProfile(true);
    try {
      const response = await updateHospitalProfile({
        ...profileForm,
        longitude: Number(profileForm.longitude),
        latitude: Number(profileForm.latitude),
      });
      setUserData(response.hospital);
      toast.success("Hospital profile updated");
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not update hospital profile");
    } finally {
      setSavingProfile(false);
    }
  };

  useEffect(() => {
    getHospitalProfile();
  }, []);

  const fetchDRPatientsStats = async () => {
    try {
      const response = await getPatientsByHospital();
      if (response) {
          setDoctorsPatientsData(response.doctors?.length ? response.doctors : staticHospitalDoctors);
      }
    } catch (error) {
      console.log("Error in fetching patient stats", error);
        setDoctorsPatientsData(staticHospitalDoctors);
    }
  };

  useEffect(() => {
    if (activeTab === "doctors") {
      fetchDRPatientsStats();
    }
  }, [activeTab]);

  const fetchAllHospitalPatients = async () => {
    try {
      const response = await getAllHospitalPatients();
      if (response) {
        const patients = response.appointments?.length ? response.appointments : staticHospitalPatients;
        setAllPatients(patients);
        setPatientsLength(response.totalAppointments || patients.length);
      }
    } catch (error) {
      console.log("Error in fetching all hospital patients", error);
      setAllPatients(staticHospitalPatients);
      setPatientsLength(staticHospitalPatients.length);
    }
  };

  useEffect(() => {
    fetchAllHospitalPatients();
  }, []);

  const fetchAllAssistants = async () => {
    try {
      const response = await getAllAssistantsForHospital();
      if (response) {
        setAllAssistants(response?.assistants);
      }
    } catch (error) {
      console.log("Error in fetching all assistants", error);
    }
  };

  useEffect(() => {
    if (activeTab === "assistants") {
      fetchAllAssistants();
    }
  }, [activeTab]);

  const navItems = [
    { id: "home", label: "Home", icon: Home },
    { id: "profile", label: "My Profile", icon: User },
    { id: "patients", label: "Todays Patients", icon: Users },
    { id: "doctors", label: "Doctor Collection", icon: UserCheck },
    { id: "assistants", label: "Assistant Collection", icon: UserPlus },
  ];

  const hospitalStats = [
    {
      icon: Users,
      label: "Total Patients",
      value: patientsLength,
      change: "+12%",
      color: "text-blue-400",
    },
    {
      icon: UserCheck,
      label: "Doctors on Duty",
      value: doctorsPatientsData.length || 0,
      change: "+2",
      color: "text-purple-400",
    },
    {
      icon: Activity,
      label: "Emergency Cases",
      value: "0",
      change: "+3",
      color: "text-red-400",
    },
  ];

  const handleLogout = async () => {
    const response = await logoutUser();
    if (response?.status === 200) {
      toast.success("Logout successful!");
      navigate("/auth");
    } else {
      toast.error("Logout failed!");
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case "home":
        return (
          <div className="space-y-6">
            {/* Hospital Overview Card */}
            <div className="bg-linear-to-r from-emerald-500/20 to-blue-500/20 p-6 rounded-xl border border-blue-500/30">
              <h2 className="text-2xl font-bold text-white mb-2">
                Hospital Overview
              </h2>
              <p className="text-gray-300">
                Real-time hospital operations dashboard
              </p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {hospitalStats.map((stat, index) => (
                <div
                  key={index}
                  className="bg-gray-800/50 p-4 rounded-xl border border-gray-700/50 hover:border-blue-500/50 transition-all duration-300"
                >
                  <div className="flex items-center justify-between mb-2">
                    <stat.icon className={`w-8 h-8 ${stat.color}`} />
                    <span className="text-xs text-green-400 bg-green-400/20 px-2 py-1 rounded-full">
                      {stat.change}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold text-white">
                    {stat.value}
                  </h3>
                  <p className="text-gray-400 text-sm">{stat.label}</p>
                </div>
              ))}
            </div>

            {/* Recent activity + alerts section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Recent admissions */}
              <div className="bg-gray-800/30 p-6 rounded-xl border border-gray-700/50">
                <h3 className="text-xl font-semibold text-white mb-4">
                  Recent Admissions
                </h3>
                <div className="space-y-3">
                  {AllPatients.slice(0, 3).map((patient, index) => (
                    <div
                      key={index}
                      className="bg-gray-700/30 p-3 rounded-lg border border-gray-600/30"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium text-white">
                            {patient.name}
                          </h4>
                          <p className="text-gray-400 text-sm">
                            {patient.condition}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-blue-400 text-sm">
                            {patient.time}
                          </p>
                          <span
                            className={`text-xs px-2 py-1 rounded-full ${
                              patient.status === "Completed"
                                ? "bg-green-400/20 text-green-400"
                                : patient.status === "In Progress"
                                ? "bg-yellow-400/20 text-yellow-400"
                                : "bg-blue-400/20 text-blue-400"
                            }`}
                          >
                            {patient.status}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Emergency alerts */}
              <div className="bg-gray-800/30 p-6 rounded-xl border border-gray-700/50">
                <h3 className="text-xl font-semibold text-white mb-4">
                  Emergency Alerts
                </h3>
                <div className="space-y-3">
                  <div className="bg-red-500/20 p-3 rounded-lg border border-red-500/30">
                    <div className="flex items-center space-x-2">
                      <AlertTriangle className="w-5 h-5 text-red-400" />
                      <span className="text-red-400 font-medium">
                        Critical Patient - Room 205
                      </span>
                    </div>
                  </div>
                  <div className="bg-yellow-500/20 p-3 rounded-lg border border-yellow-500/30">
                    <div className="flex items-center space-x-2">
                      <Clock className="w-5 h-5 text-yellow-400" />
                      <span className="text-yellow-400 font-medium">
                        Lab Results Pending - 3 Hours
                      </span>
                    </div>
                  </div>
                  <div className="bg-blue-500/20 p-3 rounded-lg border border-blue-500/30">
                    <div className="flex items-center space-x-2">
                      <Building className="w-5 h-5 text-blue-400" />
                      <span className="text-blue-400 font-medium">
                        Maintenance - OR 3 Tomorrow
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case "profile":
        return (
          <form onSubmit={handleProfileSave} className="mx-auto max-w-3xl space-y-6 rounded-2xl border border-gray-700/50 bg-gray-800/30 p-6">
            <div><h2 className="text-2xl font-bold text-white">Hospital Profile</h2><p className="mt-1 text-gray-400">Keep your hospital information current for patients.</p></div>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {[["name", "Hospital name", "text"], ["phone", "Phone number", "tel"], ["licenseNumber", "License number", "text"], ["address", "Address", "text"], ["latitude", "Latitude", "number"], ["longitude", "Longitude", "number"]].map(([field, label, type]) => <label key={field} className={`${field === "address" ? "md:col-span-2" : ""} text-sm text-gray-300`}>{label}<input required type={type} step={type === "number" ? "any" : undefined} value={profileForm[field]} onChange={(event) => setProfileForm((current) => ({ ...current, [field]: event.target.value }))} className="mt-2 w-full rounded-lg border border-gray-700 bg-gray-900 px-4 py-3 text-white outline-none focus:border-emerald-500" /></label>)}
            </div>
            <div className="flex justify-end"><button disabled={savingProfile} className="rounded-lg bg-emerald-600 px-5 py-3 font-semibold text-white hover:bg-emerald-500 disabled:opacity-60">{savingProfile ? "Saving..." : "Save Profile"}</button></div>
          </form>
        );

      case "patients":
        const filteredPatients = AllPatients.filter((patient) => {
          const name = patient.name?.toLowerCase() || "";
          const phone = patient.phone || "";
          const query = searchQuery.toLowerCase();
          return name.includes(query) || phone.includes(query);
        });

        return (
          <div className="space-y-6">
            <div><h2 className="text-2xl font-bold text-white">Today&apos;s Patients</h2><p className="mt-1 text-gray-400">Appointments booked at your hospital.</p></div>
            <div className="relative max-w-md"><Search className="absolute left-3 top-3 text-gray-500" size={18} /><input value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} placeholder="Search patient or phone..." className="w-full rounded-lg border border-gray-700 bg-gray-900 py-2.5 pl-10 pr-4 text-white outline-none focus:border-emerald-500" /></div>
            {filteredPatients.length === 0 ? <div className="rounded-xl border border-gray-700/50 bg-gray-800/30 p-10 text-center text-gray-400">No patient appointments found.</div> : <div className="overflow-hidden rounded-xl border border-gray-700/50 bg-gray-800/30"><div className="hidden grid-cols-5 gap-4 border-b border-gray-700 px-5 py-3 text-xs uppercase tracking-wide text-gray-500 md:grid"><span>Patient</span><span>Doctor</span><span>Appointment</span><span>Contact</span><span>Status</span></div>{filteredPatients.map((patient) => <div key={patient.appointmentId || patient._id} className="grid gap-2 border-b border-gray-700/50 p-5 last:border-0 md:grid-cols-5 md:items-center md:gap-4"><div><p className="font-medium text-white">{patient.name || "Unknown patient"}</p><p className="text-xs capitalize text-gray-500">{patient.gender || ""}</p></div><div className="text-sm text-gray-300">{patient.doctorName || "Assigned doctor"}</div><div className="text-sm text-gray-400">{patient.appointmentDate ? new Date(patient.appointmentDate).toLocaleString() : "Scheduled"}</div><div className="flex items-center gap-2 text-sm text-gray-400"><Phone size={15} />{patient.phone || "Not provided"}</div><span className="w-fit rounded-full bg-blue-500/15 px-2 py-1 text-xs text-blue-300">{patient.status || "Booked"}</span></div>)}</div>}
          </div>
        );

      case "doctors":
        return (
          <div className="space-y-6">
            {/* Doctor-patient list component */}
            <DrPatientsListByHospital data={doctorsPatientsData} />
          </div>
        );

      case "assistants":
        return (
          <div className="space-y-6">
            {/* All assistants data */}
            <AllAssistants data={allAssistants} />
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-gray-900 via-black to-gray-800 flex">
      <header className="fixed left-0 right-0 top-0 z-20 flex h-16 items-center justify-between border-b border-gray-700/50 bg-gray-950/95 px-4 backdrop-blur-md md:pl-6">
        <div className="flex items-center gap-3">
          <button onClick={() => setToggleSideBar((current) => !current)} className="rounded-lg p-2 text-gray-300 hover:bg-gray-800 md:hidden" aria-label="Toggle navigation"><PanelLeft className="h-5 w-5" /></button>
          <Building className="h-6 w-6 text-emerald-400" />
          <div><p className="font-semibold text-white">{userData?.name || "Hospital Dashboard"}</p><p className="text-xs text-gray-500">Hospital administration</p></div>
        </div>
        <div className="flex items-center gap-2"><button onClick={getHospitalProfile} className="rounded-lg p-2 text-gray-400 hover:bg-gray-800 hover:text-white" title="Refresh profile"><Activity className="h-5 w-5" /></button><button onClick={handleLogout} className="flex items-center gap-2 rounded-lg border border-gray-700 px-3 py-2 text-sm text-gray-300 hover:border-red-500 hover:text-red-400"><LogOut className="h-4 w-4" /> <span className="hidden sm:inline">Logout</span></button></div>
      </header>
      {/* Sidebar */}
      {toggleSideBar && (
        <div className="fixed bottom-0 left-0 top-16 z-10 w-64 bg-gray-900/95 border-r border-gray-700/40 p-4 backdrop-blur-lg md:sticky md:top-16 md:h-[calc(100vh-4rem)]">
          <h2 className="text-white text-2xl font-bold mb-6">Dashboard</h2>

          <nav className="space-y-2">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-all ${
                  activeTab === item.id
                    ? "bg-blue-500 text-white"
                    : "text-gray-300 hover:bg-gray-700"
                }`}
              >
                <item.icon className="w-5 h-5" />
                {item.label}
              </button>
            ))}
          </nav>

          <button
            onClick={handleLogout}
            className="mt-6 w-full flex items-center gap-3 px-3 py-2 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30"
          >
            <LogOut className="w-5 h-5" />
            Logout
          </button>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto p-6 pt-24">{renderContent()}</div>
    </div>
  );
};

export default HospitalDashboard;
