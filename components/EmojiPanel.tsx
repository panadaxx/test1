import React from 'react';

const EMOJIS = [
  "😀", "😃", "😄", "😁", "😆", "😅", "😂", "🤣", "😊", "😇",
  "🙂", "🙃", "😉", "😌", "😍", "🥰", "😘", "😗", "😙", "😚",
  "😋", "😛", "😝", "😜", "🤪", "🤨", "🧐", "🤓", "😎", "🥸",
  "🤩", "🥳", "😏", "😒", "😞", "😔", "😟", "😕", "🙁", "☹️",
  "😣", "😖", "😫", "😩", "🥺", "😢", "😭", "😤", "😠", "😡",
  "🤬", "🤯", "😳", "🥵", "🥶", "😱", "😨", "😰", "😥", "😓",
  "🤗", "🤔", "🤭", "🤫", "🤥", "😶", "😐", "😑", "😬", "🙄",
  "😯", "😦", "😧", "😮", "😲", "🥱", "😴", "🤤", "😪", "😵",
  "🤐", "🥴", "🤢", "🤮", "🤧", "😷", "🤒", "🤕", "🤑", "🤠",
  "👍", "👎", "👊", "✌️", "👌", "💪", "🙏", "👋", "👏", "❤️",
  "💔", "💖", "💘", "🌹", "🥀", "🎉", "🎂", "🎁", "🎈", "💯"
];

interface EmojiPanelProps {
  onSelect: (emoji: string) => void;
  theme?: 'light' | 'dark';
}

export const EmojiPanel: React.FC<EmojiPanelProps> = ({ onSelect, theme = 'light' }) => {
  return (
    <div className="h-64 overflow-y-auto bg-[#F7F7F7] dark:bg-[#191919] border-t border-[#ECECEC] dark:border-gray-800 p-4 animate-in slide-in-from-bottom-10 duration-200 transition-colors">
      <div className="grid grid-cols-8 gap-4 place-items-center">
        {EMOJIS.map((emoji) => (
          <button
            key={emoji}
            onClick={() => onSelect(emoji)}
            className="text-2xl hover:bg-gray-200 dark:hover:bg-gray-700 rounded p-1 transition-colors select-none"
          >
            {emoji}
          </button>
        ))}
      </div>
    </div>
  );
};