import "@fontsource/barlow-condensed/500.css";
import "@fontsource/barlow-condensed/600.css";
import "@fontsource/barlow-condensed/700-italic.css";
import "@fontsource/rajdhani/700.css";
import "./style.css";
export const metadata = {
  title: "myBarca · El Clásico replay",
  description:
    "Follow Ansu Fati’s equalizer and explore player density in the October 2020 Clásico.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
