
export const calculateEnneagramType = (answers: number[]): number => {
  if (answers.length === 0) {
    // Retorna um tipo aleatório se nenhuma resposta for dada
    return Math.floor(Math.random() * 9) + 1;
  }

  const frequencyMap = answers.reduce((acc, typeId) => {
    acc[typeId] = (acc[typeId] || 0) + 1;
    return acc;
  }, {} as Record<number, number>);

  let dominantTypeId = -1;
  let maxFrequency = -1;

  for (const typeId in frequencyMap) {
    if (frequencyMap[typeId] > maxFrequency) {
      maxFrequency = frequencyMap[typeId];
      dominantTypeId = parseInt(typeId, 10);
    }
  }

  return dominantTypeId;
};
