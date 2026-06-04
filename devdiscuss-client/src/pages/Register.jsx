import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { register } from '../api/auth';
import { setCredentials } from '../store/authSlice';
import toast from 'react-hot-toast';

export default function Register() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [form, setForm]      = useState({ username:'', name:'', email:'', password:'', password_confirmation:'' });
  const [errors, setErrors]  = useState({});
  const [loading, setLoading]= useState(false);

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault(); setErrors({}); setLoading(true);
    try {
      const res = await register(form);
      dispatch(setCredentials({ user: res.data.user, token: res.data.token }));
      toast.success('Welcome to DevDiscuss! 🎉');
      navigate('/');
    } catch (err) {
      if (err.response?.data?.errors) setErrors(err.response.data.errors);
      else toast.error(err.response?.data?.message || 'Registration failed.');
    } finally { setLoading(false); }
  };

  const fields = [
    { key:'username', label:'Username',        type:'text',     placeholder:'e.g. john_dev' },
    { key:'name',     label:'Display Name',    type:'text',     placeholder:'John Doe' },
    { key:'email',    label:'Email',           type:'email',    placeholder:'john@example.com' },
    { key:'password', label:'Password',        type:'password', placeholder:'Min 8 characters' },
    { key:'password_confirmation', label:'Confirm Password', type:'password', placeholder:'Repeat password' },
  ];

  return (
    <div className="auth-page">
      <div className="auth-card" style={{ maxWidth: 460 }}>
        <h1 className="auth-title">Create account 🚀</h1>
        <p className="auth-subtitle">Join DevDiscuss — ask, discuss, and learn.</p>

        <form onSubmit={handleSubmit}>
          {fields.map(f => (
            <div className="form-group" key={f.key}>
              <label className="form-label">{f.label}</label>
              <input
                className="form-input"
                type={f.type} placeholder={f.placeholder}
                value={form[f.key]} onChange={set(f.key)} required
              />
              {errors[f.key] && <p className="form-error">{errors[f.key][0]}</p>}
            </div>
          ))}
          <button className="btn btn-primary" style={{ width:'100%', justifyContent:'center' }} disabled={loading}>
            {loading ? 'Creating account…' : 'Sign Up'}
          </button>
        </form>

        <p className="auth-footer">
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </div>
    </div>
  );
}
