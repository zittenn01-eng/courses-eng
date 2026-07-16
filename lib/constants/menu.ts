export interface MenuItem {
  name: string;
  id: string;
}

export interface MenuSection {
  category: string; // 이수구분
  items: MenuItem[]; // 이수영역
}

export const MENU_DATA: MenuSection[] = [
  {
    category: "기초교양",
    items: [
      { name: "학문의기초", id: "basic-foundation" }
    ]
  },
  {
    category: "핵심교양",
    items: [
      { name: "(핵심)인문", id: "core-humanities" },
      { name: "(핵심)사회", id: "core-society" },
      { name: "(핵심)외국어", id: "core-foreign" },
      { name: "(핵심)예술체육", id: "core-art" },
      { name: "(핵심)INU세미나", id: "core-inu" },
      { name: "(핵심)과학기술", id: "core-science" }
    ]
  },
  {
    category: "심화교양",
    items: [
      { name: "예술체육", id: "advanced-art" },
      { name: "과학기술", id: "advanced-science" },
      { name: "사회", id: "advanced-society" },
      { name: "인문", id: "advanced-humanities" },
      { name: "외국어", id: "advanced-foreign" }
    ]
  }
];

