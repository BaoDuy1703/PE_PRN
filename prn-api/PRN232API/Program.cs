using Microsoft.EntityFrameworkCore;
using PRN232API.Data;
using PRN232API.DTOs;
using PRN232API.Models;

var builder = WebApplication.CreateBuilder(args);

// 1) DbContext
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection")));

// 2) CORS: đọc danh sách origin từ cấu hình (hoặc cho phép tất cả nếu chưa cấu hình)
var origins = builder.Configuration.GetSection("Cors:Origins").Get<string[]>() ?? Array.Empty<string>();
builder.Services.AddCors(options =>
{
    options.AddPolicy("Frontend", p =>
    {
        if (origins.Length > 0)
            p.WithOrigins(origins).AllowAnyHeader().AllowAnyMethod();
        else
            p.AllowAnyOrigin().AllowAnyHeader().AllowAnyMethod(); // dev nhanh
    });
});

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();

// 3) Auto-migrate
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    //db.Database.Migrate();
}

// 4) Middlewares
app.UseCors("Frontend"); // <-- đặt SAU khi build app, TRƯỚC khi map endpoints

var enableSwagger = app.Environment.IsDevelopment() || builder.Configuration.GetValue<bool>("EnableSwagger");
if (enableSwagger)
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

// Nếu deploy lên Render mà gặp redirect loop, có thể tạm comment dòng này.
// app.UseHttpsRedirection();

// 5) Endpoints

// GET all posts with optional search and sort
app.MapGet("/api/posts", async (string? search, string? sort, AppDbContext db) =>
{
    var query = db.Posts.AsQueryable();

    if (!string.IsNullOrWhiteSpace(search))
    {
        var keyword = $"%{search.Trim()}%";
        query = query.Where(p => EF.Functions.ILike(p.Name, keyword));
    }

    var sortOrder = sort?.Trim().ToLowerInvariant();
    query = sortOrder switch
    {
        "desc" => query.OrderByDescending(p => p.Name),
        _ => query.OrderBy(p => p.Name)
    };

    var posts = await query.ToListAsync();
    var postDtos = posts.Select(p => new PostResponseDto
    {
        Id = p.Id,
        Name = p.Name,
        Description = p.Description,
        Image = p.Image,
        CreatedAt = p.CreatedAt,
        UpdatedAt = p.UpdatedAt
    }).ToList();

    return Results.Ok(postDtos);
});

// GET single post
app.MapGet("/api/posts/{id:guid}", async (Guid id, AppDbContext db) =>
{
    var post = await db.Posts.FindAsync(id);
    if (post is null) return Results.NotFound();

    var postDto = new PostResponseDto
    {
        Id = post.Id,
        Name = post.Name,
        Description = post.Description,
        Image = post.Image,
        CreatedAt = post.CreatedAt,
        UpdatedAt = post.UpdatedAt
    };

    return Results.Ok(postDto);
});

// POST create post
app.MapPost("/api/posts", async (CreatePostDto createDto, AppDbContext db) =>
{
    var post = new Post
    {
        Id = Guid.NewGuid(),
        Name = createDto.Name.Trim(),
        Description = createDto.Description.Trim(),
        Image = string.IsNullOrWhiteSpace(createDto.Image) ? null : createDto.Image.Trim(),
        CreatedAt = DateTime.UtcNow
    };

    db.Posts.Add(post);
    await db.SaveChangesAsync();

    var responseDto = new PostResponseDto
    {
        Id = post.Id,
        Name = post.Name,
        Description = post.Description,
        Image = post.Image,
        CreatedAt = post.CreatedAt,
        UpdatedAt = post.UpdatedAt
    };

    return Results.Created($"/api/posts/{post.Id}", responseDto);
});

// PUT update post
app.MapPut("/api/posts/{id:guid}", async (Guid id, UpdatePostDto updateDto, AppDbContext db) =>
{
    var post = await db.Posts.FindAsync(id);
    if (post is null) return Results.NotFound();

    if (!string.IsNullOrWhiteSpace(updateDto.Name)) post.Name = updateDto.Name.Trim();
    if (!string.IsNullOrWhiteSpace(updateDto.Description)) post.Description = updateDto.Description.Trim();
    if (updateDto.Image != null) post.Image = string.IsNullOrWhiteSpace(updateDto.Image) ? null : updateDto.Image.Trim();
    post.UpdatedAt = DateTime.UtcNow;

    await db.SaveChangesAsync();

    var responseDto = new PostResponseDto
    {
        Id = post.Id,
        Name = post.Name,
        Description = post.Description,
        Image = post.Image,
        CreatedAt = post.CreatedAt,
        UpdatedAt = post.UpdatedAt
    };

    return Results.Ok(responseDto);
});


// DELETE post
app.MapDelete("/api/posts/{id:guid}", async (Guid id, AppDbContext db) =>
{
    var post = await db.Posts.FindAsync(id);
    if (post is null) return Results.NotFound();

    db.Posts.Remove(post);
    await db.SaveChangesAsync();
    return Results.Ok();
});

app.Run();