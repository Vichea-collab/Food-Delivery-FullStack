import React, { useEffect, useContext } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { StoreContext } from '../../context/StoreContext'; // 🔍 check path
import axios from 'axios';
import { toast } from 'react-toastify';
import './Verify.css';

const Verify = () => {
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const { url } = useContext(StoreContext);
  const navigate = useNavigate();

  useEffect(() => {
    const controller = new AbortController();
    const verifyPayment = async () => {
      if (!sessionId) {
        navigate("/cart", { replace: true });
        return;
      }
      try {
        const { data } = await axios.post(`${url}/api/order/verify`, { sessionId }, {
          signal: controller.signal,
        });
        if (data.success) {
          toast.success("Payment verified");
        } else {
          toast.info(data.message);
        }
      } catch (error) {
        if (controller.signal.aborted) return;
        toast.error("Unable to verify payment.");
      }
      navigate("/myorders", { replace: true });
    };
    verifyPayment();
    return () => controller.abort();
  }, [navigate, sessionId, url]);

  return (
    <div className='verify'>
      <div className="spinner"></div>
    </div>
  );
};

export default Verify;
