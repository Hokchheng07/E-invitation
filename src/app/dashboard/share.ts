export function inviteMessage(name: string, url: string) {
  return `សូមគោរពអញ្ជើញ ${name} ចូលរួមពិធីអាពាហ៍ពិពាហ៍របស់យើងខ្ញុំ 💐\n${url}`;
}
export function telegramLink(name: string, url: string) {
  const text = `សូមគោរពអញ្ជើញ ${name} ចូលរួមពិធីអាពាហ៍ពិពាហ៍របស់យើងខ្ញុំ 💐`;
  return `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`;
}
export function messengerLink(url: string) {
  return `fb-messenger://share/?link=${encodeURIComponent(url)}`;
}
