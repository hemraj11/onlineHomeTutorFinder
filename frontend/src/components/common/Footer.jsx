import { Link } from 'react-router-dom';
import { FiFacebook, FiTwitter, FiInstagram, FiLinkedin, FiMail, FiPhone, FiMapPin, FiArrowRight } from 'react-icons/fi';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  const footerLinks = {
    learn: [
      { name: 'About Us', path: '/about' },
      { name: 'Find Tutors', path: '/tutors' },
      { name: 'Success Stories', path: '#' },
      { name: 'Blog', path: '#' },
    ],
    help: [
      { name: 'How It Works', path: '#' },
      { name: 'Safety Tips', path: '#' },
      { name: 'Growth Center', path: '#' },
      { name: 'Contact Us', path: '/contact' },
    ],
    legal: [
      { name: 'Terms & Conditions', path: '#' },
      { name: 'Privacy Policy', path: '#' },
      { name: 'Cookie Policy', path: '#' },
    ],
  };

  const socialLinks = [
    { icon: FiFacebook, href: '#', label: 'Facebook' },
    { icon: FiTwitter, href: '#', label: 'Twitter' },
    { icon: FiInstagram, href: '#', label: 'Instagram' },
    { icon: FiLinkedin, href: '#', label: 'LinkedIn' },
  ];

  return (
    <footer className="bg-gray-900 text-gray-400 overflow-hidden relative">
      {/* Decorative Blur */}
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-primary-600 rounded-full blur-[150px] opacity-10 -ml-48 -mb-48" />

      <div className="max-w-7xl mx-auto px-6 pt-24 pb-12 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-16 mb-20">
          {/* Brand Identity */}
          <div className="lg:col-span-4 space-y-8">
            <Link to="/" className="flex items-center gap-3 group">
              <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-2xl group-hover:scale-110 transition-transform duration-500">
                <span className="text-gray-900 font-black text-2xl tracking-tighter">TF</span>
              </div>
              <div className="flex flex-col -space-y-1">
                <span className="font-black text-xl text-white tracking-tight">TutorFinder</span>
                <span className="text-[9px] font-black text-primary-400 uppercase tracking-[0.3em]">Connecting Tutors & Students</span>
              </div>
            </Link>
            <p className="text-gray-500 font-medium leading-relaxed max-w-sm">
              We connect students with qualified tutors across Nepal for personalized learning and growth.
            </p>
            <div className="space-y-4">
              <div className="flex items-center gap-4 text-sm font-bold group hover:text-white transition-colors cursor-pointer">
                <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center group-hover:bg-primary-600 group-hover:shadow-lg transition-all">
                  <FiMapPin className="w-4 h-4" />
                </div>
                <span>Kailali, Nepal</span>
              </div>
              <div className="flex items-center gap-4 text-sm font-bold group hover:text-white transition-colors cursor-pointer">
                <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center group-hover:bg-primary-600 group-hover:shadow-lg transition-all">
                  <FiMail className="w-4 h-4" />
                </div>
                <span>hello@tutorfinder.com</span>
              </div>
            </div>
          </div>

          {/* Links Sections */}
          <div className="lg:col-span-8">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-12">
              <div className="space-y-6">
                <h3 className="text-xs font-black text-white uppercase tracking-[0.3em] pl-1 border-l-2 border-primary-500">Learn</h3>
                <ul className="space-y-4">
                  {footerLinks.learn.map((link) => (
                    <li key={link.name}>
                      <Link
                        to={link.path}
                        className="text-sm font-bold hover:text-white transition-all flex items-center group/link"
                      >
                        <FiArrowRight className="w-3 h-3 mr-0 group-hover:mr-2 opacity-0 group-hover:opacity-100 transition-all text-primary-400" />
                        {link.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-6">
                <h3 className="text-xs font-black text-white uppercase tracking-[0.3em] pl-1 border-l-2 border-indigo-500">Help</h3>
                <ul className="space-y-4">
                  {footerLinks.help.map((link) => (
                    <li key={link.name}>
                      <Link
                        to={link.path}
                        className="text-sm font-bold hover:text-white transition-all flex items-center group/link"
                      >
                        <FiArrowRight className="w-3 h-3 mr-0 group-hover:mr-2 opacity-0 group-hover:opacity-100 transition-all text-indigo-400" />
                        {link.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-6">
                <h3 className="text-xs font-black text-white uppercase tracking-[0.3em] pl-1 border-l-2 border-emerald-500">Legal</h3>
                <ul className="space-y-4">
                  {footerLinks.legal.map((link) => (
                    <li key={link.name}>
                      <Link
                        to={link.path}
                        className="text-sm font-bold hover:text-white transition-all flex items-center group/link"
                      >
                        <FiArrowRight className="w-3 h-3 mr-0 group-hover:mr-2 opacity-0 group-hover:opacity-100 transition-all text-emerald-400" />
                        {link.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Newsletter / Mini Call */}
            <div className="mt-16 p-8 bg-white/5 rounded-[2rem] border border-white/10 flex flex-col md:flex-row items-center justify-between gap-6">
              <div>
                <h4 className="text-white font-black text-xl tracking-tight">Subscribe</h4>
                <p className="text-sm font-medium text-gray-500">Get weekly updates and tips from our top tutors.</p>
              </div>
              <div className="flex w-full md:w-auto gap-2">
                <input type="email" placeholder="Email Address" className="w-full md:w-64 h-12 px-6 bg-white/5 border-none rounded-xl text-white font-bold outline-none focus:ring-1 focus:ring-primary-500" />
                <button className="h-12 px-6 bg-white text-gray-900 font-black text-sm rounded-xl hover:scale-105 transition-all">Subscribe</button>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Bottom */}
        <div className="pt-12 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-8">
          <p className="text-xs font-black text-gray-600 uppercase tracking-widest">
            &copy; {currentYear} TutorFinder. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            {socialLinks.map((social) => (
              <a
                key={social.label}
                href={social.href}
                aria-label={social.label}
                className="w-12 h-12 rounded-xl bg-white/5 text-gray-400 flex items-center justify-center hover:bg-white hover:text-gray-900 hover:scale-110 transition-all duration-300 shadow-xl"
              >
                <social.icon className="w-5 h-5 transition-transform" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
