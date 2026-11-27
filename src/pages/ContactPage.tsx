import React, { useState, type ChangeEvent, type SyntheticEvent } from 'react';
import { Link } from 'react-router';
import { Header } from '../components/Header';
import type { CartItem } from '../types';
import './ContactPage.css';

type ContactPageProps = {
  cart: CartItem[];
};

interface ContactFormData {
  fullName: string;
  email: string;
  topic: 'order-issue' | 'shipping' | 'returns' | 'product-inquiry' | 'other';
  orderId: string;
  message: string;
}

interface FormErrors {
  fullName?: string;
  email?: string;
  message?: string;
}

export const ContactPage: React.FC<ContactPageProps> = ({ cart }) => {
  const [formData, setFormData] = useState<ContactFormData>({
    fullName: '',
    email: '',
    topic: 'order-issue',
    orderId: '',
    message: '',
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.fullName.trim()) {
      newErrors.fullName = 'Please enter your full name.';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Please enter your email address.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address.';
    }

    if (!formData.message.trim() || formData.message.trim().length < 10) {
      newErrors.message = 'Please provide at least 10 characters describing your request.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Clear error when user starts typing
    if (errors[name as keyof FormErrors]) {
      setErrors((prev) => ({
        ...prev,
        [name]: undefined,
      }));
    }
  };

  const handleSubmit = async (e: SyntheticEvent<HTMLFormElement>) => {
  e.preventDefault();
  if (!validateForm()) return;

  setIsSubmitting(true);

  // Simulate API submission
  await new Promise((resolve) => setTimeout(resolve, 800));

  setIsSubmitting(false);
  setIsSubmitted(true);
};

  const handleReset = () => {
    setFormData({
      fullName: '',
      email: '',
      topic: 'order-issue',
      orderId: '',
      message: '',
    });
    setIsSubmitted(false);
    setErrors({});
  };

  return (
    <div className="ssd-page-wrapper">
      <title>Contact — Form &amp; Field</title>
      <Header cart={cart} />

      {/* Main Contact Container */}
      <main className="ssd-main-container">
        <div className="page-eyebrow">HERE TO HELP <span>/</span> HUMAN SUPPORT</div>
        <h1 className="ssd-page-title">Let’s sort it out<span>.</span></h1>

        <div className="ssd-contact-grid">
          {/* Left Column: Contact Form Card */}
          <section className="ssd-card ssd-form-card">
            {isSubmitted ? (
              <div className="ssd-success-state">
                <div className="ssd-success-badge">✓ Message Received</div>
                <h2>Thank you, {formData.fullName}!</h2>
                <p>
                  This is a demo confirmation
                  {formData.orderId ? ` for Order #${formData.orderId}` : ''}. Your message
                  was not sent, and no email will be sent to <strong>{formData.email}</strong>.
                </p>
                <button
                  type="button"
                  className="ssd-primary-button"
                  onClick={handleReset}
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate>
                <h2 className="ssd-section-heading">Send us a message</h2>

                <div className="ssd-form-group">
                  <label htmlFor="fullName">Full Name *</label>
                  <input
                    id="fullName"
                    name="fullName"
                    type="text"
                    value={formData.fullName}
                    onChange={handleChange}
                    placeholder="Jane Doe"
                    className={errors.fullName ? 'ssd-input-error' : ''}
                  />
                  {errors.fullName && (
                    <span className="ssd-error-text">{errors.fullName}</span>
                  )}
                </div>

                <div className="ssd-form-group">
                  <label htmlFor="email">Email Address *</label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="jane.doe@example.com"
                    className={errors.email ? 'ssd-input-error' : ''}
                  />
                  {errors.email && (
                    <span className="ssd-error-text">{errors.email}</span>
                  )}
                </div>

                <div className="ssd-form-row">
                  <div className="ssd-form-group">
                    <label htmlFor="topic">What can we help you with?</label>
                    <select
                      id="topic"
                      name="topic"
                      value={formData.topic}
                      onChange={handleChange}
                    >
                      <option value="order-issue">Order Issue / Missing Item</option>
                      <option value="shipping">Shipping & Delivery Tracking</option>
                      <option value="returns">Returns & Refunds</option>
                      <option value="product-inquiry">Product Question</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  <div className="ssd-form-group">
                    <label htmlFor="orderId">Order ID (Optional)</label>
                    <input
                      id="orderId"
                      name="orderId"
                      type="text"
                      value={formData.orderId}
                      onChange={handleChange}
                      placeholder="e.g., d60dfd63-656c..."
                    />
                  </div>
                </div>

                <div className="ssd-form-group">
                  <label htmlFor="message">Message *</label>
                  <textarea
                    id="message"
                    name="message"
                    rows={5}
                    value={formData.message}
                    onChange={handleChange}
                    placeholder="Tell us how we can assist you..."
                    className={errors.message ? 'ssd-input-error' : ''}
                  />
                  {errors.message && (
                    <span className="ssd-error-text">{errors.message}</span>
                  )}
                </div>

                <button
                  type="submit"
                  className="ssd-primary-button"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Sending Message...' : 'Submit Request'}
                </button>
              </form>
            )}
          </section>

          {/* Right Column: Support Summary & Quick Links (Matches Checkout Summary Card) */}
          <aside className="ssd-card ssd-info-card">
            <h2 className="ssd-section-heading">Quick Self-Service</h2>
            <p className="ssd-muted-text">
              Need immediate updates on a recent purchase? Check your order status anytime.
            </p>

            <Link to="/orders" className="ssd-secondary-button">
              Track & Manage Your Orders
            </Link>

            <hr className="ssd-divider" />

            <h3 className="ssd-subheading">Support Hours & Channels</h3>
            <ul className="ssd-info-list">
              <li>
                <span className="ssd-info-label">Email Support:</span>
                <span>support@formandfield.com</span>
              </li>
              <li>
                <span className="ssd-info-label">Phone:</span>
                <span>1-800-555-0199</span>
              </li>
              <li>
                <span className="ssd-info-label">Hours:</span>
                <span>Mon – Fri, 9:00 AM – 6:00 PM EST</span>
              </li>
              <li>
                <span className="ssd-info-label">Response Time:</span>
                <span className="ssd-green-highlight">Under 24 hours</span>
              </li>
            </ul>

            <hr className="ssd-divider" />

            <h3 className="ssd-subheading">Common Questions</h3>
            <div className="ssd-faq-item">
              <strong>Where is my Order ID?</strong>
              <p>
                Visit the <Link to="/orders">Orders</Link> page—your UUID Order ID is listed in
                the top-right corner of each order box.
              </p>
            </div>
            <div className="ssd-faq-item">
              <strong>Can I change my delivery speed?</strong>
              <p>
                Delivery options (FREE, $4.99, or $9.99 shipping) can be updated prior to
                shipment from your order details.
              </p>
            </div>
          </aside>
        </div>
      </main>

    </div>
  );
};

export default ContactPage;