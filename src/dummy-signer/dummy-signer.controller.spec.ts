import { Test, TestingModule } from '@nestjs/testing';
import { DummySignerController } from './dummy-signer.controller';

describe('DummySignerController', () => {
  let controller: DummySignerController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [DummySignerController],
    }).compile();

    controller = module.get<DummySignerController>(DummySignerController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
