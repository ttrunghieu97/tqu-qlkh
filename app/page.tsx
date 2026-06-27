import { UserForm } from "@/components/features/submission/user-form"

export default function Home() {
  return (
    <div className="bg-gradient-to-b from-white via-gray-50/60 to-white">
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <div className="mb-8 text-center">
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-gray-950 sm:text-3xl">
            Nộp thông tin sản phẩm khoa học
          </h1>
          <p className="mx-auto mt-3 whitespace-nowrap text-sm leading-6 text-gray-500 sm:text-base">
            Cập nhật thông tin cá nhân, công trình nghiên cứu, minh chứng trong một quy trình thống nhất.
          </p>
        </div>

        <div className="rounded-2xl border border-gray-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.06),0_8px_24px_rgba(15,23,42,0.04)]">
          <UserForm />
        </div>
      </section>
    </div>
  )
}
