import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useDispatch, useSelector } from 'react-redux';
import { fetchSchemes, enrollSubscriber } from '../../store/slices/chitFundSlice';
import { Coins, Users, Calendar, ArrowRight, ShieldCheck, Loader2, ArrowLeft } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

const ChitServiceSelection = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { schemes, loading } = useSelector((state) => state.chitFund);
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(fetchSchemes());
  }, [dispatch]);

  const handleJoin = async (schemeId) => {
    try {
      // Find the customerId from the user object (stored in auth state)
      const customerId = user?.customer?.id;
      
      if (!customerId) {
          toast.error("Customer profile not found. Please complete your KYC.");
          return;
      }

      await dispatch(enrollSubscriber({ schemeId, customerId })).unwrap();
      toast.success('Successfully joined the chit scheme!');
      navigate('/customer/dashboard');
    } catch (error) {
      toast.error(error || 'Failed to join scheme');
    }
  };

  // Safe mapping for active schemes
  const activeSchemes = Array.isArray(schemes) ? schemes : [];

  return (
    <div className="space-y-12 pb-20">
      <div className="flex items-center gap-4">
          <Link to="/customer/services" className="p-2 hover:bg-gray-100 rounded-full transition-all">
            <ArrowLeft size={24} />
          </Link>
          <div>
            <h1 className="text-4xl font-display font-bold">Chit Fund Schemes</h1>
            <p className="text-gray-500 text-lg">Invest monthly and grow your savings with our trusted chit plans.</p>
          </div>
      </div>

      {loading && activeSchemes.length === 0 ? (
        <div className="flex items-center justify-center h-64">
          <Loader2 className="animate-spin text-gold" size={48} />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {activeSchemes.length > 0 ? activeSchemes.map((scheme, index) => (
            <motion.div
              key={scheme?.id || index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="glass-card overflow-hidden group"
            >
              <div className="p-8">
                <div className="flex justify-between items-start mb-6">
                  <div className={`px-4 py-1 rounded-full text-[10px] font-black tracking-widest uppercase ${
                    scheme?.status === 'ACTIVE' ? 'bg-green-100 text-green-600' : 'bg-gold/10 text-gold'
                  }`}>
                    {scheme?.status || "PENDING"}
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest">Monthly Pay</p>
                    <p className="text-2xl font-black text-gold">₹{parseFloat(scheme?.monthlyInstallment || 0).toLocaleString()}</p>
                  </div>
                </div>

                <h3 className="text-2xl font-bold mb-4">{scheme?.schemeName || "Unknown Scheme"}</h3>
                
                <div className="grid grid-cols-2 gap-4 mb-8">
                  <div className="p-4 bg-gray-50 rounded-2xl">
                    <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest mb-1">Total Value</p>
                    <p className="text-lg font-bold">₹{parseFloat(scheme?.totalAmount || 0).toLocaleString()}</p>
                  </div>
                  <div className="p-4 bg-gray-50 rounded-2xl">
                    <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest mb-1">Duration</p>
                    <p className="text-lg font-bold">{scheme?.durationMonths || 0} Mo</p>
                  </div>
                </div>

                <div className="space-y-4 mb-10">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500 flex items-center gap-2 font-medium">
                      <Users size={16} className="text-gold" /> Subscribers
                    </span>
                    <span className="font-bold">{scheme?.currentSubscribers || 0} / {scheme?.maxSubscribers || 0}</span>
                  </div>
                  <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${((scheme?.currentSubscribers || 0) / (scheme?.maxSubscribers || 1)) * 100}%` }}
                      className="h-full bg-gold-gradient"
                    />
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500 flex items-center gap-2 font-medium">
                      <Calendar size={16} className="text-gold" /> Start Date
                    </span>
                    <span className="font-bold">
                      {scheme?.startDate ? new Date(scheme.startDate).toLocaleDateString() : "N/A"}
                    </span>
                  </div>
                </div>

                <button 
                  onClick={() => handleJoin(scheme?.id)}
                  disabled={scheme?.currentSubscribers >= scheme?.maxSubscribers}
                  className="w-full py-4 bg-gold-gradient text-white rounded-2xl font-bold flex items-center justify-center gap-2 shadow-xl shadow-gold/20 hover:shadow-gold/40 transition-all disabled:opacity-50 disabled:grayscale"
                >
                  {scheme?.currentSubscribers >= scheme?.maxSubscribers ? 'Fully Subscribed' : <>Join This Scheme <ArrowRight size={18} /></>}
                </button>
              </div>
            </motion.div>
          )) : (
            <div className="col-span-full text-center py-20 bg-gray-50 rounded-[3rem]">
                <Coins size={48} className="mx-auto text-gray-300 mb-4" />
                <h3 className="text-xl font-bold">No Active Schemes</h3>
                <p className="text-gray-500">Check back later for new chit fund opportunities.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ChitServiceSelection;
