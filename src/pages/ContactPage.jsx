import { useState } from 'react';

export function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState({
    name: false,
    email: false,
    message: false,
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (event) => {
    event.preventDefault();

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    const nextErrors = {
      name: trimmedName === '',
      email:
        trimmedEmail === '' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail),
      message: trimmedMessage === '',
    };

    setErrors(nextErrors);

    if (nextErrors.name || nextErrors.email || nextErrors.message) {
      setSubmitted(false);
      return;
    }

    setSubmitted(true);
    setName('');
    setEmail('');
    setMessage('');
  };

  return (
    <section className="studyhub-section">
      <div className="container">
        <h1>Get in Touch</h1>
        <p>
          Questions about a course? Send us a message and we&apos;ll get back
          to you.
        </p>

        <div className="contact-columns">
          <div>
            <h2>Contact Info</h2>
            <p className="mb-3">
              <strong>Email:</strong>{' '}
              <a href="mailto:hello@studyhub.edu">hello@studyhub.edu</a>
            </p>
            <p className="mb-3">
              <strong>Location:</strong> Chandigarh, India
            </p>
            <p>
              <strong>Response time:</strong> Within 2 working days
            </p>
          </div>

          <div>
            {submitted && (
              <div className="success-box" role="status" aria-live="polite">
                Message sent. We&apos;ll reply within two working days.
              </div>
            )}

            <form
              className="studyhub-form"
              onSubmit={handleSubmit}
              noValidate
            >
              <div className={`form-row required${errors.name ? ' invalid' : ''}`}>
                <label htmlFor="contactName">Full Name</label>
                <input
                  type="text"
                  id="contactName"
                  name="name"
                  value={name}
                  onChange={(event) => {
                    setName(event.target.value);
                    if (errors.name) setErrors((prev) => ({ ...prev, name: false }));
                  }}
                  placeholder="e.g. Aarav Sharma"
                />
                {errors.name && (
                  <p className="error-text">Please enter your name.</p>
                )}
              </div>

              <div className={`form-row required${errors.email ? ' invalid' : ''}`}>
                <label htmlFor="contactEmail">Email Address</label>
                <input
                  type="email"
                  id="contactEmail"
                  name="email"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    if (errors.email) setErrors((prev) => ({ ...prev, email: false }));
                  }}
                  placeholder="e.g. aarav@example.com"
                />
                {errors.email && (
                  <p className="error-text">Please enter your email.</p>
                )}
              </div>

              <div className={`form-row required${errors.message ? ' invalid' : ''}`}>
                <label htmlFor="contactMessage">Message</label>
                <textarea
                  id="contactMessage"
                  name="message"
                  rows={5}
                  value={message}
                  onChange={(event) => {
                    setMessage(event.target.value);
                    if (errors.message) {
                      setErrors((prev) => ({ ...prev, message: false }));
                    }
                  }}
                  placeholder="How can we help?"
                />
                {errors.message && (
                  <p className="error-text">Please enter a message.</p>
                )}
              </div>

              <button type="submit" className="btn btn-primary">
                Send Message
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
