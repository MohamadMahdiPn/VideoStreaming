using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace VideoStreaming.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class VideoController : ControllerBase
    {
        #region Constructor

        private readonly IWebHostEnvironment _env;

        public VideoController(IWebHostEnvironment env) => _env = env;


        #endregion

        [HttpGet("stream")]
        public IActionResult Stream()
        {
            var path = Path.Combine(_env.ContentRootPath, "Media", "Ice.Age.Collision.Course.2016.720p.BluRay.Dubbed.ZarFilm.mkv");

            if (!System.IO.File.Exists(path))
                return NotFound("ویدئو یافت نشد.");

            return PhysicalFile(path, "video/mp4", enableRangeProcessing: true);
        }
    }
}
