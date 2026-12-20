export function samples(id: number) {
  return (
    (
      {
        43: '[{"name":"Voquarn","count":100}]',
        44: "name,count\nVoquarn,100",
        46: "name: Voquarn\ncount: 100",
        47: "<name>Voquarn</name>",
        48: "Hello دنیا",
        49: "eyJhbGciOiJub25lIn0.eyJuYW1lIjoiVm9xdWFybiJ9.",
        50: "hello world 123",
        51: "<div><h1>Tools</h1></div>",
        52: "p{color:#ff5400}",
        53: "function add(a,b){return a+b}",
        54: "<!-- comment --><p   id='sample'>Hello</p>",
        55: "p { color: #ffffff; }",
        56: "const value = 2 + 2; console.log(value);",
        57: "select id,name from users where id=1",
        59: "Voquarn",
        60: "0 9 * * 1",
        61: "1700000000",
        62: "hello world?",
        63: "Before",
        64: "# Hello\n\n**Welcome**",
        65: "## Voquarn",
      } as Record<number, string>
    )[id] || '{"name":"Voquarn","tools":100}'
  );
}
export function options(id: number) {
  if ([41, 51, 52, 53].includes(id))
    return id === 41
      ? ["2 spaces", "4 spaces", "Compact"]
      : ["2 spaces", "4 spaces"];
  if (id === 43 || id === 44) return ["Comma", "Semicolon", "Tab"];
  if (id === 48 || id === 62) return ["Encode", "Decode"];
  return (
    (
      {
        50: ["g", "gi", "gm", "gim", "gu"],
        57: ["sql", "postgresql", "mysql", "sqlite"],
        58: ["1", "5", "10", "100"],
        59: ["SHA-256", "SHA-384", "SHA-512"],
        61: ["Seconds", "Milliseconds", "ISO date"],
      } as Record<number, string[]>
    )[id] || []
  );
}
