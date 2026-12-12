import { randomUUID } from 'node:crypto';

type Tuuid = `${string}-${string}-${string}-${string}-${string}`

const CompCode = (): Tuuid => {
  const uuid = randomUUID() as Tuuid;
  return uuid;
}

console.log(CompCode());

export default CompCode;