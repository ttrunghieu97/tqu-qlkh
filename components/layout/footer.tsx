import Image from "next/image"
import Link from "next/link"
import { Phone, Mail, MapPin } from "lucide-react"
import { FaFacebook, FaYoutube, FaTwitter, FaLinkedin, FaInstagram, FaTiktok } from "react-icons/fa";

export default function Footer() {
  return (
    <footer className="bg-yellow-400 text-black dark:bg-gray-800 dark:text-white pt-3">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-8">
          <div className="lg:col-span-3">
            <div className="flex flex-col items-center text-center gap-4 mb-8">
              <div className="rounded-full bg-white p-1">
                <div className="relative h-[150px] w-[150px]">
                  <Image
                    src="/img/favicon.png"
                    alt="Logo"
                    fill
                    sizes="150px"
                    className="rounded-full object-contain"
                    loading="lazy"
                  />
                </div>
              </div>
              <div className="leading-tight">
                <h2 className="font-bold text-2xl uppercase">trường đại học tân trào</h2>
              </div>
            </div>
            <div className="space-y-4">
              <div className="flex items-start gap-2">
                <MapPin className="w-5 h-5 mt-1 flex-shrink-0" />
                <p className="font-bold">Km 6, xã Trung Môn, huyện Yên Sơn, tỉnh Tuyên Quang</p>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-5 h-5 flex-shrink-0" />
                <div>
                  <p className="font-bold">02073 892 012</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-5 h-5 flex-shrink-0" />
                <p>
                  <Link href="mailto:dhtt@tqu.edu.vn" className="text-blue-600 underline font-bold">dhtt@tqu.edu.vn</Link>
                </p>
              </div>
              <div className="flex justify-center space-x-4 mb-4">
                <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" aria-label="Facebook">
                  <FaFacebook className="text-2xl hover:text-amber-600" />
                </a>
                <a href="https://youtube.com" target="_blank" rel="noopener noreferrer" aria-label="Youtube">
                  <FaYoutube className="text-2xl hover:text-amber-600" />
                </a>
                <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                  <FaInstagram className="text-2xl hover:text-amber-600" />
                </a>
                <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" aria-label="Twitter">
                  <FaTwitter className="text-2xl hover:text-amber-600" />
                </a>
                <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
                  <FaLinkedin className="text-2xl hover:text-amber-600" />
                </a>
                <a href="https://tiktok.com" target="_blank" rel="noopener noreferrer" aria-label="TikTok">
                  <FaTiktok className="text-2xl hover:text-amber-600" />
                </a>
              </div>
            </div>
          </div>



          <div className="lg:col-span-3">
            <h3 className="font-bold text-red-500 dark:text-red-300 mb-4 uppercase text-center">bản đồ chỉ dẫn</h3>
            <ul className="space-y-2">
              <div className="flex-1">
                <div className="w-full h-96">
                  <iframe
                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3703.5104543039156!2d105.17620949017925!3d21.837837824544515!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3134ac51ccd87fd5%3A0x6ac53cb7d9861b01!2sTan%20Trao%20in%20Tuyen%20Quang%20University!5e0!3m2!1sen!2sus!4v1728869998468!5m2!1sen!2sus"
                    width="100%"
                    height="100%"
                    style={{ border: 0 }}
                    allowFullScreen
                    loading="lazy"
                    title="Bản đồ chỉ dẫn Trường Đại học Tân Trào"
                  ></iframe>
                </div>
              </div>
            </ul>
          </div>
        </div>
        {/* Line & Copyright */}
        <div className="border-t border-green-700 dark:border-green-600 my-3"></div>
        <Link href="https://hieutt.id.vn/" target="_blank" rel="noopener noreferrer" className="text-center text-sm tracking-wide text-black/60 hover:underline">
          <p className="text-center text-sm tracking-wide text-black/60">
            Designed by{" "}
            <span className="font-semibold text-black">Tề Trung Hiếu</span>
            <span className="mx-2 inline-block h-3 w-px bg-black/20 align-text-bottom" />
            <span className="font-medium text-black/80">ĐH CNTT - K2</span>
          </p>
        </Link>
      </div>


    </footer>
  )
}
