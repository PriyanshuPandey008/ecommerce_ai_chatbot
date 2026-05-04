import { useEffect, useState } from "react";
import { X, LogOut, Upload, Eye, EyeOff } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { logout, updateProfile } from "../../store/slices/authSlice";
import { toggleProfilePanel } from "../../store/slices/popupSlice";
import { axiosInstance } from "../../lib/axios";

const ProfilePanel = () => {
  const dispatch = useDispatch();
  const { authUser, isUpdatingProfile } = useSelector((state) => state.auth);
  const { isProfilePanelOpen } = useSelector((state) => state.popup);

  const [formData, setFormData] = useState({ name: "", email: "" });
  const [passData, setPassData] = useState({ oldPassword: "", newPassword: "", confirmPassword: "" });
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);

  useEffect(() => {
    if (authUser) {
      setFormData({ name: authUser.name, email: authUser.email });
    }
  }, [authUser]);

  if (!isProfilePanelOpen || !authUser) return null;

  const handleUpdate = (e) => {
    e.preventDefault();
    dispatch(updateProfile(formData));
  };

  const handlePasswordUpdate = async (e) => {
    e.preventDefault();
    if (passData.newPassword !== passData.confirmPassword) {
      return toast.error("Passwords do not match");
    }
    try {
      setIsUpdatingPassword(true);
      await axiosInstance.put("/auth/password/update", {
        oldPassword: passData.oldPassword,
        newPassword: passData.newPassword
      });
      toast.success("Password updated successfully");
      setPassData({ oldPassword: "", newPassword: "", confirmPassword: "" });
    } catch (error) {
      toast.error(error.response?.data?.message || "Password update failed");
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  const handleLogout = () => {
    dispatch(logout());
    dispatch(toggleProfilePanel());
  };

  return (
    <>
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
        onClick={() => dispatch(toggleProfilePanel())}
      />
      <div className="fixed top-0 right-0 h-full w-80 bg-[#0b1329] text-white border-l border-slate-800 z-50 transform transition-transform shadow-2xl flex flex-col overflow-y-auto">
        <div className="p-6 flex items-center justify-between">
          <h2 className="text-sm font-semibold tracking-wide text-slate-300">Profile</h2>
          <button
            onClick={() => dispatch(toggleProfilePanel())}
            className="w-8 h-8 rounded-full border border-slate-600 flex items-center justify-center hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4 text-slate-300" />
          </button>
        </div>

        <div className="px-6 pb-6 flex-1">
          <div className="flex flex-col items-center mb-8">
            <div className="w-20 h-20 rounded-full bg-yellow-400 flex items-center justify-center text-3xl font-bold text-slate-900 mb-3 border-4 border-slate-800">
              {authUser?.avatar?.url ? (
                <img src={authUser.avatar.url} alt="Avatar" className="w-full h-full rounded-full object-cover" />
              ) : (
                authUser.name.charAt(0).toUpperCase()
              )}
            </div>
            <h3 className="text-base font-medium">{authUser.name}</h3>
            <p className="text-xs text-slate-400">{authUser.email}</p>
          </div>

          <form onSubmit={handleUpdate} className="space-y-3 mb-8">
            <h4 className="text-xs font-semibold text-slate-300 mb-2">Update Profile</h4>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-4 py-2.5 bg-[#15234b] border border-slate-700/50 rounded text-sm focus:outline-none focus:border-blue-500 placeholder-slate-500"
              placeholder="Name"
            />
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full px-4 py-2.5 bg-[#15234b] border border-slate-700/50 rounded text-sm focus:outline-none focus:border-blue-500 placeholder-slate-500"
              disabled
              placeholder="Email"
            />
            <button type="button" className="flex items-center space-x-2 text-xs text-slate-400 hover:text-white transition-colors py-1">
              <Upload className="w-3 h-3" />
              <span>Upload Avatar</span>
            </button>
            <button
              type="submit"
              disabled={isUpdatingProfile}
              className="w-full py-2.5 bg-[#0e3b7b] text-white rounded text-sm font-medium hover:bg-[#124b9d] transition-colors flex justify-center items-center"
            >
              {isUpdatingProfile ? (
                 <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : "Save Changes"}
            </button>
          </form>

          <form onSubmit={handlePasswordUpdate} className="space-y-3 mb-8">
            <h4 className="text-xs font-semibold text-slate-300 mb-2">Update Password</h4>
            <input
              type="password"
              value={passData.oldPassword}
              onChange={(e) => setPassData({ ...passData, oldPassword: e.target.value })}
              className="w-full px-4 py-2.5 bg-[#15234b] border border-slate-700/50 rounded text-sm focus:outline-none focus:border-blue-500 placeholder-slate-500"
              placeholder="Current Password"
              required
            />
            <input
              type="password"
              value={passData.newPassword}
              onChange={(e) => setPassData({ ...passData, newPassword: e.target.value })}
              className="w-full px-4 py-2.5 bg-[#15234b] border border-slate-700/50 rounded text-sm focus:outline-none focus:border-blue-500 placeholder-slate-500"
              placeholder="New Password"
              required
            />
            <input
              type="password"
              value={passData.confirmPassword}
              onChange={(e) => setPassData({ ...passData, confirmPassword: e.target.value })}
              className="w-full px-4 py-2.5 bg-[#15234b] border border-slate-700/50 rounded text-sm focus:outline-none focus:border-blue-500 placeholder-slate-500"
              placeholder="Confirm Password"
              required
            />
            <button
              type="submit"
              disabled={isUpdatingPassword}
              className="w-full py-2.5 bg-[#0e3b7b] text-white rounded text-sm font-medium hover:bg-[#124b9d] transition-colors flex justify-center items-center"
            >
              {isUpdatingPassword ? (
                 <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : "Update Password"}
            </button>
          </form>

          <button
            onClick={handleLogout}
            className="w-full py-2.5 bg-[#3a1c2a] text-[#ef4444] rounded text-sm font-medium hover:bg-[#4a2234] transition-colors flex items-center justify-center space-x-2"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </>
  );
};

export default ProfilePanel;
