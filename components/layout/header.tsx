import Link from 'next/link'
import Image from 'next/image'

export default function Header() {

	return (
		<>
			{/* Logo and university name */}
			<div className="bg-yellow-500 dark:bg-gray-800 px-4 py-4 z-30 relative">
				<div className="container mx-auto flex flex-col lg:flex-row items-center justify-between">
					<Link href="/" className="flex items-center mb-4 lg:mb-0">
						<div className="relative w-[130px] h-[130px] mr-4 flex-shrink-0">
							<Image src="/img/favicon.png" alt="TTrU Logo" fill sizes="130px" className="object-contain" priority />
						</div>
						<div className="text-center lg:text-left">
							<h1 className="text-2xl font-bold uppercase dark:text-gray-100 text-center">UBND Tỉnh Tuyên Quang</h1>
							<h2 className="text-2xl uppercase font-bold dark:text-gray-100 text-center">Trường Đại học Tân Trào</h2>
							<p className="text-xl uppercase dark:text-gray-400 text-center font-bold text-slate-900">Phòng QLKH & Hợp tác QT</p>
							<p className="text-xs uppercase dark:text-gray-400 text-center font-bold text-slate-900">									Hệ thống quản lý sản phẩm khoa học </p>
						</div>
					</Link>
					<div className="hidden md:flex items-center">
						<div className="relative w-[400px] h-[135px]">
							<Image src="/img/thong-diep.png" alt="Thông điệp" fill sizes="400px" className="object-contain" priority />
						</div>
					</div>
				</div>
			</div>


		</>
	)
}
