"use client";

import { useState, useMemo, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Plus, Edit, Trash2, X } from "lucide-react";

interface VocaBirthday {
  id: number;
  name: string;
  date: Date;
  color: string;
}

interface BirthdayManagementClientProps {
  initialBirthdays: VocaBirthday[];
}

export default function BirthdayManagementClient({ initialBirthdays }: BirthdayManagementClientProps) {
  const [birthdays, setBirthdays] = useState(initialBirthdays);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentBirthday, setCurrentBirthday] = useState<VocaBirthday | null>(null);
  
  const [formData, setFormData] = useState({
    name: "",
    date: "",
    color: "#39C5BB",
  });
  
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setBirthdays(initialBirthdays);
  }, [initialBirthdays]);

  const isAllSelected = useMemo(() => birthdays.length > 0 && selectedIds.size === birthdays.length, [selectedIds, birthdays]);

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds(new Set(birthdays.map(b => b.id)));
    } else {
      setSelectedIds(new Set());
    }
  };

  const handleSelectOne = (id: number) => {
    const newSelectedIds = new Set(selectedIds);
    if (newSelectedIds.has(id)) {
      newSelectedIds.delete(id);
    } else {
      newSelectedIds.add(id);
    }
    setSelectedIds(newSelectedIds);
  };

  const openModal = (birthday?: VocaBirthday) => {
    if (birthday) {
      setCurrentBirthday(birthday);
      setFormData({
        name: birthday.name,
        date: new Date(birthday.date).toISOString().split('T')[0],
        color: birthday.color,
      });
    } else {
      setCurrentBirthday(null);
      setFormData({
        name: "",
        date: "",
        color: "#39C5BB",
      });
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setCurrentBirthday(null);
    setFormData({
      name: "",
      date: "",
      color: "#39C5BB",
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);

    try {
      const url = currentBirthday ? `/api/birthdays/${currentBirthday.id}` : "/api/birthdays";
      const method = currentBirthday ? "PATCH" : "POST";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!response.ok) throw new Error("Failed to save birthday");
      
      closeModal();
      router.refresh();
    } catch (error) {
      console.error(error);
      alert("저장에 실패했습니다.");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteMany = async () => {
    if (selectedIds.size === 0) return;
    if (!confirm(`${selectedIds.size}개의 항목을 정말로 삭제하시겠습니까?`)) return;
    if (loading) return;
    setLoading(true);

    try {
      const response = await fetch(`/api/birthdays`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: Array.from(selectedIds) }),
      });

      if (!response.ok) throw new Error("Failed to delete birthdays");

      setSelectedIds(new Set());
      router.refresh();
    } catch (error) {
      console.error(error);
      alert("삭제에 실패했습니다.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="mb-6 flex justify-between items-center">
        <div>
          {selectedIds.size > 0 && (
            <button
              onClick={handleDeleteMany}
              className="flex items-center gap-2 rounded-lg bg-red-500/20 px-4 py-2 font-bold text-red-700 dark:text-red-400 transition-colors hover:bg-red-500/30"
            >
              <Trash2 size={16} />
              {isAllSelected ? '모두 제거' : '선택 삭제'}
            </button>
          )}
        </div>
        <button
          onClick={() => openModal()}
          className="flex items-center gap-2 rounded-lg bg-[#39C5BB] px-4 py-2 font-bold text-[#04211e] transition-colors hover:bg-[#2fa098]"
        >
          <Plus size={20} />
          생일 정보 추가
        </button>
      </div>

      <div className="overflow-hidden rounded-2xl border-[1.5px] border-[var(--line)] bg-[var(--bg)] shadow-sm">
        <table className="min-w-full divide-y divide-[var(--line)] text-center">
          <thead className="bg-[var(--surface)]">
            <tr>
              <th scope="col" className="px-4 py-3 w-20 align-middle">
                <div className="flex flex-col items-center justify-center gap-1">
                  <input
                    type="checkbox"
                    checked={isAllSelected}
                    onChange={handleSelectAll}
                    className="h-5 w-5 rounded border-[var(--line)] bg-[var(--bg)] text-[#0b6e66] dark:text-[#39C5BB] focus:ring-[#39C5BB] focus:ring-offset-0 cursor-pointer"
                  />
                  <span className="text-[10px] font-medium text-[var(--muted)] whitespace-nowrap">전체</span>
                </div>
              </th>
              <th scope="col" className="px-6 py-5 text-left text-sm font-semibold text-[var(--ink)] w-48">
                이름
              </th>
              <th scope="col" className="px-6 py-5 text-left text-sm font-semibold text-[var(--ink)] w-40">
                생일
              </th>
              <th scope="col" className="px-6 py-5 text-center text-sm font-semibold text-[var(--ink)] w-32">
                색상
              </th>
              <th scope="col" className="px-6 py-5 text-center text-sm font-semibold text-[var(--ink)] w-24">
                수정
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--line)]">
            {birthdays.map((birthday) => (
              <tr 
                key={birthday.id} 
                className={`transition-colors duration-200 ${selectedIds.has(birthday.id) ? 'bg-[#39C5BB]/10' : 'hover:bg-[var(--surface)]'}`}
              >
                <td className="px-4 py-4">
                  <div className="flex justify-center">
                    <input
                      type="checkbox"
                      checked={selectedIds.has(birthday.id)}
                      onChange={() => handleSelectOne(birthday.id)}
                      className="h-5 w-5 rounded border-[var(--line)] bg-[var(--bg)] text-[#0b6e66] dark:text-[#39C5BB] focus:ring-[#39C5BB] focus:ring-offset-0 cursor-pointer"
                    />
                  </div>
                </td>
                <td className="px-6 py-4 text-left">
                  <span className="text-sm font-medium text-[var(--ink)]">{birthday.name}</span>
                </td>
                <td className="px-6 py-4 text-left text-sm text-[var(--ink)]">
                  {new Date(birthday.date).toLocaleDateString()}
                </td>
                <td className="px-6 py-4 text-center">
                  <div className="flex justify-center items-center gap-2">
                    <div 
                      className="w-6 h-6 rounded-full border-[1.5px] border-[var(--line)]"
                      style={{ backgroundColor: birthday.color }}
                    />
                    <span className="text-xs text-[var(--muted)] font-mono">{birthday.color}</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-center">
                  <button
                    onClick={() => openModal(birthday)}
                    className="rounded-lg p-2 text-[var(--muted)] transition-all hover:bg-[var(--mint-band)] hover:text-[var(--ink)] hover:scale-110 mx-auto"
                    title="수정"
                  >
                    <Edit size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="w-full max-w-md rounded-2xl border-[1.5px] border-[var(--line)] bg-[var(--bg)] p-6 shadow-2xl scale-100 animate-in zoom-in-95 duration-200">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold text-[var(--ink)]">
                {currentBirthday ? "생일 정보 수정" : "생일 정보 추가"}
              </h2>
              <button onClick={closeModal} className="text-[var(--muted)] hover:text-[var(--ink)] transition-colors">
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-medium text-[var(--muted)]">
                  이름
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full rounded-xl border-[1.5px] border-[var(--line)] bg-[var(--surface)] px-4 py-3 text-[var(--ink)] placeholder-[var(--muted)] focus:border-[#39C5BB] focus:outline-none focus:ring-1 focus:ring-[#39C5BB] transition-all"
                  placeholder="캐릭터 이름"
                  required
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-[var(--muted)]">
                  생일 (출시일)
                </label>
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  className="w-full rounded-xl border-[1.5px] border-[var(--line)] bg-[var(--surface)] px-4 py-3 text-[var(--ink)] placeholder-[var(--muted)] focus:border-[#39C5BB] focus:outline-none focus:ring-1 focus:ring-[#39C5BB] transition-all"
                  required
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-[var(--muted)]">
                  대표 색상
                </label>
                <div className="flex gap-3">
                  <input
                    type="color"
                    value={formData.color}
                    onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                    className="h-12 w-12 rounded-lg border-0 bg-transparent p-0 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={formData.color}
                    onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                    className="flex-1 rounded-xl border-[1.5px] border-[var(--line)] bg-[var(--surface)] px-4 py-3 text-[var(--ink)] placeholder-[var(--muted)] focus:border-[#39C5BB] focus:outline-none focus:ring-1 focus:ring-[#39C5BB] transition-all font-mono"
                    placeholder="#000000"
                    required
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="rounded-xl px-5 py-2.5 text-sm font-medium text-[var(--muted)] hover:bg-[var(--surface)] hover:text-[var(--ink)] transition-colors"
                >
                  취소
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="rounded-xl bg-[#39C5BB] px-6 py-2.5 text-sm font-bold text-[#04211e] hover:bg-[#2fa098] disabled:opacity-50 transition-colors"
                >
                  {loading ? "저장 중..." : "저장"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
