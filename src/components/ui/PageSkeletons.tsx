import React from 'react';

function Bone({ className = '' }: { className?: string }) {
  return <div aria-hidden="true" className={`skeleton-bone ${className}`} />;
}

function SkeletonFrame({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label={label}
      className="min-h-screen bg-[#FFFFFF] text-[#111111]"
    >
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}

/** Home (/): Asymmetric Bento Hero + Right Spotlight + USP strip + 1st Rack preview */
export function HomePageSkeleton() {
  return (
    <SkeletonFrame label="Đang tải trang chủ Skybox">
      <div className="mx-auto max-w-[1440px] px-4 pb-16 pt-[78px] sm:px-6 md:pt-[96px] lg:px-8">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-5">
          <div className="relative overflow-hidden rounded-3xl border border-[#111111]/8 bg-[#F4F4F5] p-6 sm:p-10 lg:col-span-8 lg:min-h-[540px]">
            <div className="flex gap-2">
              <Bone className="h-7 w-28 rounded-full" />
              <Bone className="h-7 w-32 rounded-full" />
              <Bone className="h-7 w-32 rounded-full" />
            </div>
            <div className="mt-28 space-y-3 sm:mt-40">
              <Bone className="h-10 w-3/4 rounded-xl sm:h-12" />
              <Bone className="h-10 w-1/2 rounded-xl sm:h-12" />
              <Bone className="mt-4 h-4 w-2/3 rounded-lg" />
              <Bone className="h-4 w-1/2 rounded-lg" />
            </div>
            <div className="mt-8 flex gap-3">
              <Bone className="h-12 w-40 rounded-full" />
              <Bone className="h-12 w-44 rounded-full" />
            </div>
          </div>

          <div className="flex flex-col gap-4 lg:col-span-4">
            <div className="flex-1 rounded-3xl border border-[#111111]/8 bg-[#FAFAFA] p-5">
              <div className="flex items-center justify-between">
                <Bone className="h-4 w-28 rounded-md" />
                <div className="flex gap-1.5">
                  <Bone className="h-6 w-8 rounded-full" />
                  <Bone className="h-6 w-8 rounded-full" />
                  <Bone className="h-6 w-8 rounded-full" />
                </div>
              </div>
              <Bone className="mt-4 aspect-[4/3] w-full rounded-2xl" />
              <div className="mt-4 flex justify-between">
                <Bone className="h-5 w-40 rounded-md" />
                <Bone className="h-5 w-20 rounded-md" />
              </div>
              <div className="mt-4 flex justify-between">
                <div className="flex gap-1.5">
                  <Bone className="h-5 w-5 rounded-full" />
                  <Bone className="h-5 w-5 rounded-full" />
                  <Bone className="h-5 w-5 rounded-full" />
                </div>
                <div className="flex gap-1.5">
                  <Bone className="h-6 w-7 rounded-md" />
                  <Bone className="h-6 w-7 rounded-md" />
                  <Bone className="h-6 w-7 rounded-md" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Bone className="h-32 rounded-3xl" />
              <Bone className="h-32 rounded-3xl" />
            </div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Bone key={i} className="h-12 rounded-2xl" />
          ))}
        </div>

        <div className="mt-14 space-y-5 border-t border-[#111111]/10 pt-10">
          <div className="flex flex-col items-center gap-2">
            <Bone className="h-3 w-36 rounded-md" />
            <Bone className="h-8 w-64 rounded-xl" />
          </div>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Bone key={i} className="h-64 rounded-3xl" />
            ))}
          </div>
        </div>
      </div>
    </SkeletonFrame>
  );
}

/** Racks (/gia-treo, /ao, /quan, /san-pham): Gender filters + 2 hanging rail bars */
export function RackPageSkeleton() {
  return (
    <SkeletonFrame label="Đang tải giá treo cửa hàng Skybox">
      <div className="mx-auto max-w-[1440px] px-4 pb-20 pt-[84px] sm:px-6 md:pt-[104px] lg:px-8">
        <div className="flex flex-col items-center gap-3 text-center">
          <Bone className="h-4 w-40 rounded-full" />
          <Bone className="h-10 w-80 max-w-full rounded-xl" />
          <Bone className="h-4 w-96 max-w-full rounded-md" />
          <div className="mt-2 flex flex-wrap justify-center gap-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <Bone key={i} className="h-10 w-28 rounded-full" />
            ))}
          </div>
          <div className="mt-2 flex flex-wrap justify-center gap-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <Bone key={i} className="h-8 w-24 rounded-full" />
            ))}
          </div>
        </div>

        {/* Dual Hanging Rail Skeletons */}
        <div className="mt-10 space-y-10">
          {Array.from({ length: 2 }).map((_, railIdx) => (
            <div
              key={railIdx}
              className="rounded-3xl border border-[#111111]/10 bg-[#FAFAFA] p-5 sm:p-7"
            >
              <div className="mb-5 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Bone className="h-6 w-16 rounded-full" />
                  <Bone className="h-6 w-44 rounded-lg" />
                </div>
                <div className="flex gap-2">
                  <Bone className="h-8 w-8 rounded-full" />
                  <Bone className="h-8 w-8 rounded-full" />
                </div>
              </div>
              <Bone className="mb-4 h-2 w-full rounded-full" />
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5">
                {Array.from({ length: 5 }).map((_, itemIdx) => (
                  <div key={itemIdx} className="flex flex-col items-center gap-2.5">
                    <Bone className="h-4 w-4 rounded-full" />
                    <Bone className="aspect-[3/4] w-full rounded-2xl" />
                    <Bone className="h-3.5 w-24 rounded-md" />
                    <Bone className="h-3 w-16 rounded-md" />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </SkeletonFrame>
  );
}

/** Shoes (/giay): Top-left title + diagonal shoe arc + Size Finder & Comparison Table */
export function ShoeArcPageSkeleton() {
  return (
    <SkeletonFrame label="Đang tải bộ sưu tập giày Skybox">
      <div className="mx-auto max-w-[1600px] px-6 pb-20 pt-[88px] md:px-12 md:pt-[106px]">
        <div className="space-y-3">
          <Bone className="h-11 w-72 rounded-xl" />
          <Bone className="h-5 w-28 rounded-md" />
          <div className="flex gap-3 pt-1">
            <Bone className="h-8 w-28 rounded-full" />
            <Bone className="h-8 w-36 rounded-full" />
            <Bone className="h-8 w-44 rounded-full" />
          </div>
        </div>

        <div className="relative my-10 flex h-[300px] items-center justify-center gap-6 overflow-hidden">
          <Bone className="hidden h-24 w-36 -rotate-6 rounded-3xl sm:block" />
          <Bone className="h-48 w-72 -rotate-12 rounded-3xl sm:h-56 sm:w-80" />
          <Bone className="hidden h-36 w-52 -rotate-6 rounded-3xl md:block" />
          <Bone className="hidden h-24 w-36 rounded-3xl lg:block" />
        </div>

        <div className="flex items-end justify-between">
          <Bone className="hidden h-4 w-16 rounded-md sm:block" />
          <Bone className="h-6 w-48 rounded-full" />
          <div className="grid grid-cols-3 gap-2">
            {Array.from({ length: 9 }).map((_, i) => (
              <Bone key={i} className="h-4 w-6 rounded-md" />
            ))}
          </div>
        </div>

        {/* Size Finder + 6-Sneaker Table Skeleton */}
        <div className="mt-16 rounded-3xl border border-[#111111]/10 bg-[#FAFAFA] p-6 sm:p-8">
          <Bone className="h-8 w-80 max-w-full rounded-xl" />
          <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
            <Bone className="h-80 rounded-3xl lg:col-span-5" />
            <div className="space-y-2.5 lg:col-span-7">
              {Array.from({ length: 6 }).map((_, i) => (
                <Bone key={i} className="h-14 w-full rounded-2xl" />
              ))}
            </div>
          </div>
        </div>
      </div>
    </SkeletonFrame>
  );
}

/** Lookbook (/lookbook): 8-col full-body arc stage + 4-col 3-row Outfit Sidebar */
export function LookbookPageSkeleton() {
  return (
    <SkeletonFrame label="Đang tải góc phối đồ Lookbook">
      <div className="mx-auto max-w-[1440px] px-4 pb-16 pt-[84px] sm:px-6 md:pt-[102px] lg:px-8">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-12 lg:gap-8">
          <div className="flex min-h-[560px] flex-col justify-between rounded-3xl border border-[#111111]/8 bg-[#FAFAFA] p-6 md:col-span-7 lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-2">
                <Bone className="h-9 w-48 rounded-xl" />
                <Bone className="h-4 w-72 rounded-md" />
              </div>
              <div className="flex gap-2">
                <Bone className="h-9 w-28 rounded-full" />
                <Bone className="h-9 w-28 rounded-full" />
              </div>
            </div>

            <div className="my-8 grid grid-cols-3 items-end gap-4 sm:grid-cols-5">
              <Bone className="h-52 rounded-2xl" />
              <Bone className="h-64 rounded-2xl" />
              <Bone className="h-80 rounded-2xl" />
              <Bone className="hidden h-64 rounded-2xl sm:block" />
              <Bone className="hidden h-52 rounded-2xl sm:block" />
            </div>

            <div className="flex gap-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <Bone key={i} className="h-8 w-16 rounded-full" />
              ))}
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-3xl border border-[#111111]/8 bg-[#FAFAFA] p-6 md:col-span-5 lg:col-span-4">
            <div className="space-y-4">
              <Bone className="h-6 w-44 rounded-lg" />
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="flex gap-3.5 border-t border-[#111111]/8 pt-4">
                  <Bone className="h-16 w-14 shrink-0 rounded-xl" />
                  <div className="flex-1 space-y-2">
                    <Bone className="h-3 w-24 rounded-md" />
                    <Bone className="h-4 w-full rounded-md" />
                    <div className="flex gap-1.5">
                      <Bone className="h-5 w-7 rounded-md" />
                      <Bone className="h-5 w-7 rounded-md" />
                      <Bone className="h-5 w-7 rounded-md" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-6 space-y-3 border-t border-[#111111]/10 pt-4">
              <div className="flex justify-between">
                <Bone className="h-4 w-28 rounded-md" />
                <Bone className="h-6 w-28 rounded-md" />
              </div>
              <Bone className="h-12 w-full rounded-full" />
            </div>
          </div>
        </div>
      </div>
    </SkeletonFrame>
  );
}

/** Body Fit (/chon-theo-dang): 3 KPI cards + Body Silhouette + 3 Step Sliders */
export function BodyFitPageSkeleton() {
  return (
    <SkeletonFrame label="Đang tải công cụ lựa size theo dáng người">
      <div className="mx-auto max-w-[1440px] px-4 pb-20 pt-[84px] md:px-8 md:pt-[102px]">
        <div className="flex flex-col justify-between gap-4 border-b border-[#111111]/10 pb-6 lg:flex-row lg:items-end">
          <div className="space-y-2">
            <Bone className="h-3.5 w-56 rounded-md" />
            <Bone className="h-10 w-96 max-w-full rounded-xl" />
            <Bone className="h-4 w-80 max-w-full rounded-md" />
          </div>
          <div className="flex flex-wrap gap-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <Bone key={i} className="h-8 w-24 rounded-full" />
            ))}
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Bone key={i} className="h-24 rounded-2xl" />
          ))}
        </div>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <Bone className="h-[380px] w-full rounded-3xl" />
            <Bone className="h-44 w-full rounded-3xl" />
          </div>
          <div className="space-y-5 lg:col-span-7">
            <Bone className="h-44 w-full rounded-3xl" />
            <Bone className="h-64 w-full rounded-3xl" />
            <Bone className="h-56 w-full rounded-3xl" />
          </div>
        </div>
      </div>
    </SkeletonFrame>
  );
}

/** Product Detail (/san-pham/:id): Breadcrumb + 7-col tall stage + 5-col specs/CTA */
export function ProductDetailPageSkeleton() {
  return (
    <SkeletonFrame label="Đang tải chi tiết sản phẩm">
      <div className="mx-auto max-w-[1440px] px-4 pb-20 pt-[84px] sm:px-6 md:px-8 md:pt-[102px]">
        <div className="mb-7 flex gap-2">
          <Bone className="h-4 w-20 rounded-md" />
          <Bone className="h-4 w-28 rounded-md" />
          <Bone className="h-4 w-44 rounded-md" />
        </div>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <Bone className="aspect-[4/4.6] w-full rounded-3xl" />
            <div className="grid grid-cols-4 gap-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <Bone key={i} className="aspect-square rounded-2xl" />
              ))}
            </div>
          </div>

          <div className="space-y-5 lg:col-span-5">
            <Bone className="h-4 w-32 rounded-full" />
            <Bone className="h-10 w-4/5 rounded-xl" />
            <Bone className="h-7 w-36 rounded-lg" />
            <div className="flex gap-2.5 pt-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <Bone key={i} className="h-9 w-9 rounded-full" />
              ))}
            </div>
            <div className="grid grid-cols-4 gap-2 pt-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <Bone key={i} className="h-11 rounded-xl" />
              ))}
            </div>
            <div className="flex gap-3 pt-2">
              <Bone className="h-12 flex-1 rounded-full" />
              <Bone className="h-12 flex-1 rounded-full" />
            </div>
            <Bone className="h-32 w-full rounded-2xl" />
          </div>
        </div>
      </div>
    </SkeletonFrame>
  );
}

/** Checkout (/thanh-toan): Back link + 7-col Customer/Payment forms + 5-col Order Summary */
export function CheckoutPageSkeleton() {
  return (
    <SkeletonFrame label="Đang tải trang thanh toán">
      <div className="mx-auto max-w-[1440px] px-4 pb-24 pt-[84px] sm:px-6 md:px-8 md:pt-[102px]">
        <Bone className="h-4 w-40 rounded-md" />
        <Bone className="mt-4 h-10 w-64 rounded-xl" />
        <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <div className="rounded-3xl border border-[#111111]/10 p-6 space-y-4">
              <Bone className="h-6 w-48 rounded-lg" />
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Bone className="h-12 rounded-xl" />
                <Bone className="h-12 rounded-xl" />
                <Bone className="h-12 rounded-xl" />
                <Bone className="h-12 rounded-xl" />
              </div>
              <Bone className="h-12 rounded-xl" />
            </div>
            <div className="rounded-3xl border border-[#111111]/10 p-6 space-y-3">
              <Bone className="h-6 w-52 rounded-lg" />
              <Bone className="h-16 rounded-2xl" />
              <Bone className="h-16 rounded-2xl" />
              <Bone className="h-16 rounded-2xl" />
            </div>
          </div>
          <div className="lg:col-span-5">
            <Bone className="h-[420px] w-full rounded-3xl" />
          </div>
        </div>
      </div>
    </SkeletonFrame>
  );
}

/** Policy (/chinh-sach): Header + 5 quick-nav chips + 2x2 policy grid */
export function PolicyPageSkeleton() {
  return (
    <SkeletonFrame label="Đang tải trang chính sách">
      <div className="mx-auto max-w-[1200px] px-4 pb-24 pt-[84px] md:px-8 md:pt-[102px]">
        <div className="space-y-3 border-b border-[#111111]/10 pb-8">
          <Bone className="h-3.5 w-60 rounded-md" />
          <Bone className="h-11 w-3/4 rounded-xl" />
          <Bone className="h-4 w-2/3 rounded-md" />
        </div>
        <div className="mt-6 flex flex-wrap gap-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <Bone key={i} className="h-10 w-36 rounded-md" />
          ))}
        </div>
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Bone key={i} className="h-60 rounded-lg" />
          ))}
        </div>
      </div>
    </SkeletonFrame>
  );
}

/** About (/ve-skybox): Editorial header + 3 story plates + Flagship & Booking form */
export function AboutPageSkeleton() {
  return (
    <SkeletonFrame label="Đang tải câu chuyện thương hiệu Skybox">
      <div className="mx-auto max-w-[1440px] px-4 pb-24 pt-[84px] sm:px-6 md:px-8 md:pt-[102px]">
        <div className="grid grid-cols-1 gap-10 border-b border-[#111111]/10 pb-14 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-6">
            <Bone className="h-3.5 w-52 rounded-md" />
            <Bone className="h-12 w-full rounded-xl" />
            <Bone className="h-12 w-3/4 rounded-xl" />
          </div>
          <div className="space-y-3 lg:col-span-6">
            <Bone className="h-4 w-full rounded-md" />
            <Bone className="h-4 w-5/6 rounded-md" />
            <Bone className="mt-4 h-11 w-56 rounded-full" />
          </div>
        </div>
        <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="space-y-3">
              <Bone className="aspect-[3/4] w-full rounded-3xl" />
              <Bone className="h-5 w-40 rounded-md" />
              <Bone className="h-3.5 w-full rounded-md" />
            </div>
          ))}
        </div>
      </div>
    </SkeletonFrame>
  );
}

/** ClothesLine (/day-phoi): Centered headline + cable bar + 9 hanging silhouettes */
export function ClothesLinePageSkeleton() {
  return (
    <SkeletonFrame label="Đang tải dây trưng bày Skybox">
      <div className="mx-auto flex h-[100svh] max-w-[1440px] flex-col justify-between px-6 pb-20 pt-[120px]">
        <div className="flex flex-col items-center gap-3 text-center">
          <Bone className="h-4 w-48 rounded-md" />
          <Bone className="h-11 w-96 max-w-full rounded-xl" />
        </div>
        <div className="space-y-5">
          <Bone className="h-1 w-full rounded-full" />
          <div className="grid grid-cols-3 gap-4 sm:grid-cols-5 lg:grid-cols-9">
            {Array.from({ length: 9 }).map((_, i) => (
              <Bone key={i} className="aspect-[3/5] rounded-2xl" />
            ))}
          </div>
        </div>
      </div>
    </SkeletonFrame>
  );
}

/** Route-aware dispatcher choosing exact skeleton layout per URL path */
export function RouteSkeleton({ pathname }: { pathname: string }) {
  if (pathname === '/') return <HomePageSkeleton />;
  if (
    pathname === '/gia-treo' ||
    pathname === '/san-pham' ||
    pathname === '/ao' ||
    pathname === '/quan'
  ) {
    return <RackPageSkeleton />;
  }
  if (pathname === '/giay') return <ShoeArcPageSkeleton />;
  if (pathname === '/lookbook') return <LookbookPageSkeleton />;
  if (pathname === '/chon-theo-dang') return <BodyFitPageSkeleton />;
  if (pathname.startsWith('/san-pham/')) return <ProductDetailPageSkeleton />;
  if (pathname === '/thanh-toan') return <CheckoutPageSkeleton />;
  if (pathname === '/chinh-sach') return <PolicyPageSkeleton />;
  if (pathname === '/ve-skybox' || pathname === '/ve-aurelia') return <AboutPageSkeleton />;
  if (pathname === '/day-phoi') return <ClothesLinePageSkeleton />;
  return <HomePageSkeleton />;
}
