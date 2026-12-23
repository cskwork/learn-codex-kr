import Link from "next/link";
import { Icon, PageHeader, btnPrimary, btnSecondary } from "@/components/omr";

export const metadata = { title: "페이지를 찾을 수 없습니다" };

export default function NotFound() {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 pb-20 pt-8 sm:px-6">
      <PageHeader band={{ left: "답안지에 없는 문항", right: "404" }} title="페이지를 찾을 수 없습니다">
        <p className="text-[0.95rem] leading-7 text-text-2">
          주소가 바뀌었거나 잘못 입력되었습니다. 저장된 학습 기록에는 영향이 없습니다.
        </p>
      </PageHeader>
      <div className="flex flex-wrap gap-2">
        <Link href="/lessons" className={btnPrimary}>
          레슨 보기
          <Icon name="arrow" />
        </Link>
        <Link href="/commands" className={btnSecondary}>
          명령어 찾기
        </Link>
      </div>
    </div>
  );
}
