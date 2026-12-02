import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { CopyService } from './copy.service';

/** 商品圖相關的三個 API：上傳用 FormData、移除用 DELETE、下載取 Blob */
describe('CopyService（商品圖）', () => {
  let service: CopyService;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(CopyService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpTesting.verify());

  it('uploadImage() 用 multipart 的 file 欄位 POST /copies/{id}/image', () => {
    const file = new File(['png'], 'tea.png', { type: 'image/png' });
    service.uploadImage(7, file).subscribe();

    const req = httpTesting.expectOne('/api/v1/copies/7/image');
    expect(req.request.method).toBe('POST');
    expect(req.request.body instanceof FormData).toBeTrue();
    expect((req.request.body as FormData).get('file')).toBe(file);
    req.flush({});
  });

  it('removeImage() 會 DELETE /copies/{id}/image', () => {
    service.removeImage(7).subscribe();

    const req = httpTesting.expectOne('/api/v1/copies/7/image');
    expect(req.request.method).toBe('DELETE');
    req.flush({});
  });

  it('image() 以 Blob 下載某個版本的圖片', () => {
    let result: Blob | undefined;
    service.image(7, 2).subscribe((blob) => (result = blob));

    const req = httpTesting.expectOne('/api/v1/copies/7/versions/2/image');
    expect(req.request.responseType).toBe('blob');
    req.flush(new Blob(['png'], { type: 'image/png' }));
    expect(result?.type).toBe('image/png');
  });
});
