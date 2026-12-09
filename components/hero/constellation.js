const goldenRatio = (1 + Math.sqrt(5)) / 2;
const length = Math.hypot(1, goldenRatio);
const short = 1 / length;
const long = goldenRatio / length;

export const vertices = [
  [-short, long, 0], [short, long, 0], [-short, -long, 0], [short, -long, 0],
  [0, -short, long], [0, short, long], [0, -short, -long], [0, short, -long],
  [long, 0, -short], [long, 0, short], [-long, 0, -short], [-long, 0, short],
];

export const edges = vertices.flatMap(([x, y, z], index) => vertices
  .slice(index + 1)
  .flatMap(([a, b, c], offset) => (
    Math.abs(Math.hypot(x - a, y - b, z - c) - 2 * short) < 0.001
      ? [[index, index + offset + 1]]
      : []
  )));

export const particlePositions = new Float32Array(180 * 3);
const angleStep = Math.PI * (3 - Math.sqrt(5));

for (let index = 0; index < particlePositions.length / 3; index++) {
  const radius = 1.5 + ((index * 31) % 97) / 97 * 3.1;
  const angle = index * angleStep;
  particlePositions.set([
    Math.cos(angle) * radius * 1.5,
    Math.sin(angle) * radius * 0.78,
    ((index * 47) % 89) / 89 * 3.2 - 1.6,
  ], index * 3);
}
