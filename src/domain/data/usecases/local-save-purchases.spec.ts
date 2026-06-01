class LocalSavePurchase {
  constructor (private readonly cacheStore: CacheStore) {}

  async save() : Promise<void> {
    this.cacheStore.delete()
  }
}

interface CacheStore {
  delete: () => void;

}

class CacheStoreSpy implements CacheStore {
  deleteCallsCount = 0;

  delete() : void {
    this.deleteCallsCount ++;
  }

}

describe("LocalSavePurchase", () => {
  test("Should not delete cache on delete.", () => {
    const cacheStore = new CacheStoreSpy();
    new LocalSavePurchase(cacheStore);

    expect(cacheStore.deleteCallsCount).toBe(0);
  });

  test("Should delete old cache on save.", async () => {
    const cacheStore = new CacheStoreSpy();
    const sut = new LocalSavePurchase(cacheStore);

    sut.save()

    expect(cacheStore.deleteCallsCount).toBe(1);
  });
});
