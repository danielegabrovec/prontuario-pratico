//go:build dipendenze

// Elenco dei pacchetti di terzi disponibili agli esempi Go dei cataloghi «File e documenti» e
// «Database dal codice». Serve solo a `go mod tidy`: il file non entra mai in una compilazione.
package prova

import (
	_ "github.com/PuerkitoBio/goquery"
	_ "github.com/disintegration/imaging"
	_ "github.com/glebarez/sqlite"
	_ "github.com/go-pdf/fpdf"
	_ "github.com/go-sql-driver/mysql"
	_ "github.com/google/uuid"
	_ "github.com/jackc/pgx/v5"
	_ "github.com/jackc/pgx/v5/pgxpool"
	_ "github.com/jackc/pgx/v5/stdlib"
	_ "github.com/jmoiron/sqlx"
	_ "github.com/pdfcpu/pdfcpu/pkg/api"
	_ "github.com/redis/go-redis/v9"
	_ "github.com/skip2/go-qrcode"
	_ "github.com/xuri/excelize/v2"
	_ "github.com/yuin/goldmark"
	_ "github.com/yuin/goldmark-meta"
	_ "go.mongodb.org/mongo-driver/v2/mongo"
	_ "gorm.io/driver/postgres"
	_ "gorm.io/gorm"
	_ "modernc.org/sqlite"
)
